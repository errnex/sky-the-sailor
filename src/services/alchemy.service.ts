import { alchemyNetworkByChainId, dashboardDataChainIds, getChainName, pharosMainnet } from "@/config/chains";
import { env } from "@/config/env";
import { ApiClientError, requireEnv, requestJson } from "@/services/api-client";
import { getOpenSeaNftHoldings, normalizeNftImageUrl } from "@/services/opensea.service";
import type { HexAddress, NftHolding, TokenHolding } from "@/types";
import { fromWei, isHexAddress } from "@/utils/format";

type AlchemyRpcResponse<T> = {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
};

type TokenBalanceItem = {
  contractAddress: HexAddress;
  tokenBalance: string;
  error?: string | null;
};

type TokenMetadata = {
  name?: string | null;
  symbol?: string | null;
  decimals?: number | null;
};

type PortfolioTokenResponse = {
  data?: {
    tokens?: PortfolioToken[];
  };
};

type PortfolioToken = {
  network?: string;
  tokenAddress?: string | null;
  tokenBalance?: string | null;
  tokenMetadata?: {
    name?: string | null;
    symbol?: string | null;
    decimals?: number | null;
  } | null;
  tokenPrices?: Array<{
    currency?: string;
    value?: string;
  }> | null;
};

type NftResponse = {
  ownedNfts?: Array<{
    contract?: {
      address?: string;
      name?: string;
      symbol?: string;
      openSeaMetadata?: {
        imageUrl?: string | null;
      };
    };
    tokenId?: string;
    name?: string;
    title?: string;
    image?: {
      cachedUrl?: string;
      thumbnailUrl?: string;
      pngUrl?: string;
      originalUrl?: string;
    };
    media?: Array<{
      gateway?: string;
      thumbnail?: string;
      raw?: string;
    }>;
    raw?: {
      metadata?: {
        name?: string;
        image?: string;
        image_url?: string;
        imageUrl?: string;
      };
    };
    collection?: {
      name?: string;
      imageUrl?: string | null;
    };
  }>;
};

const zeroAddress = "0x0000000000000000000000000000000000000000" as HexAddress;

function getNetwork(chainId: number) {
  const network = alchemyNetworkByChainId[chainId];
  if (!network) {
    throw new ApiClientError("Alchemy is not configured for this chain.", 400, { chainId });
  }
  return network;
}

function getChainIdByAlchemyNetwork(network: string) {
  const entry = Object.entries(alchemyNetworkByChainId).find(([, value]) => value === network);
  return entry ? Number(entry[0]) : 1;
}

function getAlchemyBase(chainId: number) {
  const network = getNetwork(chainId);
  if (network === (process.env.NEXT_PUBLIC_ALCHEMY_NETWORK || "eth-mainnet")) {
    return env.alchemyBaseUrl.replace(/\/$/, "");
  }
  return `https://${network}.g.alchemy.com`;
}

async function alchemyRpc<T>(chainId: number, method: string, params: unknown[]) {
  const key = requireEnv(env.alchemyApiKey, "NEXT_PUBLIC_ALCHEMY_API_KEY");
  const url = `${getAlchemyBase(chainId)}/v2/${key}`;
  const payload = await requestJson<AlchemyRpcResponse<T>>(
    url,
    {
      method: "POST",
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method,
        params
      })
    },
    `Alchemy ${method} request failed`
  );

  if (payload.error) {
    throw new ApiClientError(payload.error.message, 502, payload.error);
  }
  return payload.result as T;
}

async function pharosRpc<T>(method: string, params: unknown[]) {
  const url = pharosMainnet.rpcUrls.default.http[0];
  const payload = await requestJson<AlchemyRpcResponse<T>>(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method,
        params
      })
    },
    `Pharos ${method} request failed`
  );

  if (payload.error) {
    throw new ApiClientError(payload.error.message, 502, payload.error);
  }

  return payload.result as T;
}

async function getTokenPriceUsd(contractAddress: string, chainId = 1) {
  if (!env.alchemyApiKey) return null;
  const network = alchemyNetworkByChainId[chainId] || "eth-mainnet";
  const url = `https://api.g.alchemy.com/prices/v1/${env.alchemyApiKey}/tokens/by-address`;
  try {
    const response = await requestJson<{
      data?: Array<{ prices?: Array<{ currency?: string; value?: string }> }>;
    }>(
      url,
      {
        method: "POST",
        body: JSON.stringify({
          addresses: [{ network, address: contractAddress }]
        })
      },
      "Alchemy price request failed"
    );
    const price = response.data?.[0]?.prices?.find((item) => item.currency === "usd")?.value;
    return price ? Number(price) : null;
  } catch {
    return null;
  }
}

async function getPortfolioTokenHoldings(owner: HexAddress, chainIds: number[]) {
  const key = requireEnv(env.alchemyApiKey, "NEXT_PUBLIC_ALCHEMY_API_KEY");
  const networks = chainIds.map((chainId) => alchemyNetworkByChainId[chainId]).filter(Boolean);
  if (networks.length === 0) return [];

  const payload = await requestJson<PortfolioTokenResponse>(
    `https://api.g.alchemy.com/data/v1/${key}/assets/tokens/by-address`,
    {
      method: "POST",
      body: JSON.stringify({
        addresses: [
          {
            address: owner,
            networks
          }
        ],
        withMetadata: true,
        withPrices: true,
        includeNativeTokens: true,
        includeErc20Tokens: true
      })
    },
    "Alchemy portfolio token request failed"
  );

  return (payload.data?.tokens || [])
    .map(normalizePortfolioToken)
    .filter((token): token is TokenHolding => Boolean(token))
    .sort((a, b) => (b.usdValue || 0) - (a.usdValue || 0));
}

function normalizePortfolioToken(token: PortfolioToken): TokenHolding | null {
  const chainId = getChainIdByAlchemyNetwork(token.network || "");
  const metadata = token.tokenMetadata || {};
  const tokenAddress = token.tokenAddress?.toLowerCase();
  const isNative = !tokenAddress || tokenAddress === zeroAddress;
  const contractAddress = isNative || !isHexAddress(tokenAddress) ? zeroAddress : (tokenAddress as HexAddress);
  const symbol = metadata.symbol || nativeSymbolByChainId(chainId);
  const name = metadata.name || nativeNameByChainId(chainId) || symbol;
  const balance = normalizePortfolioBalance(token.tokenBalance, metadata.decimals ?? 18);
  const price = readUsdPrice(token.tokenPrices);
  const numericBalance = Number(balance);
  const usdValue = price !== null && Number.isFinite(numericBalance) ? numericBalance * price : 0;

  if (Number(balance) <= 0 && usdValue <= 0) return null;

  return {
    id: `${chainId}:${contractAddress}:${symbol}`,
    name,
    symbol,
    balance,
    usdValue,
    contractAddress,
    chainId,
    chainName: getChainName(chainId)
  };
}

function normalizePortfolioBalance(value: string | null | undefined, decimals: number) {
  if (!value) return "0";
  if (value.startsWith("0x")) {
    return fromWei(BigInt(value), decimals);
  }
  return value;
}

function readUsdPrice(prices?: Array<{ currency?: string; value?: string }> | null) {
  const value = prices?.find((price) => price.currency?.toLowerCase() === "usd")?.value;
  return value ? Number(value) : null;
}

async function getNativeTokenHolding(address: HexAddress, chainId: number): Promise<TokenHolding | null> {
  const result = await alchemyRpc<string>(chainId, "eth_getBalance", [address, "latest"]);
  const rawBalance = BigInt(result || "0x0");

  if (rawBalance <= 0n) return null;

  const symbol = nativeSymbolByChainId(chainId);
  const balance = fromWei(rawBalance, 18);
  const price = await getNativeTokenPriceUsd(chainId);
  const numericBalance = Number(balance);

  return {
    id: `${chainId}:native`,
    name: nativeNameByChainId(chainId),
    symbol,
    balance,
    usdValue: price !== null && Number.isFinite(numericBalance) ? numericBalance * price : 0,
    contractAddress: zeroAddress,
    chainId,
    chainName: getChainName(chainId)
  };
}

export async function getPharosNativeTokenHolding(address: HexAddress): Promise<TokenHolding> {
  const result = await pharosRpc<string>("eth_getBalance", [address, "latest"]).catch(() => "0x0");
  const rawBalance = BigInt(result || "0x0");
  const balance = fromWei(rawBalance, pharosMainnet.nativeCurrency.decimals);

  return {
    id: `${pharosMainnet.id}:native`,
    name: "Pharos",
    symbol: pharosMainnet.nativeCurrency.symbol,
    balance,
    usdValue: 0,
    contractAddress: zeroAddress,
    chainId: pharosMainnet.id,
    chainName: getChainName(pharosMainnet.id)
  };
}

async function getNativeTokenPriceUsd(chainId: number) {
  const symbol = nativeSymbolByChainId(chainId);
  if (!env.alchemyApiKey || !symbol) return null;

  try {
    const response = await requestJson<{
      data?: Array<{ symbol?: string; prices?: Array<{ currency?: string; value?: string }> }>;
    }>(
      `https://api.g.alchemy.com/prices/v1/${env.alchemyApiKey}/tokens/by-symbol?symbols=${encodeURIComponent(symbol)}`,
      undefined,
      "Alchemy native price request failed"
    );
    const price = response.data?.[0]?.prices?.find((item) => item.currency === "usd")?.value;
    return price ? Number(price) : null;
  } catch {
    return null;
  }
}

function nativeSymbolByChainId(chainId: number) {
  const symbolByChainId: Record<number, string> = {
    1: "ETH",
    10: "ETH",
    56: "BNB",
    137: "POL",
    42161: "ETH",
    8453: "ETH",
    1672: "PROS",
    688689: "PHRS"
  };
  return symbolByChainId[chainId] || "ETH";
}

function nativeNameByChainId(chainId: number) {
  const nameByChainId: Record<number, string> = {
    1: "Ethereum",
    10: "Ethereum",
    56: "BNB",
    137: "Polygon",
    42161: "Ethereum",
    8453: "Ethereum",
    1672: "Pharos",
    688689: "Pharos Testnet"
  };
  return nameByChainId[chainId] || nativeSymbolByChainId(chainId);
}

async function getTokenHoldingsFromRpc(address: HexAddress, chainId: number): Promise<TokenHolding[]> {
  const [nativeHolding, result] = await Promise.all([
    getNativeTokenHolding(address, chainId),
    alchemyRpc<{ tokenBalances: TokenBalanceItem[] }>(chainId, "alchemy_getTokenBalances", [address])
  ]);

  const positiveBalances = (result.tokenBalances || []).filter((item) => {
    if (!item.contractAddress || item.error) return false;
    try {
      return BigInt(item.tokenBalance || "0x0") > 0n;
    } catch {
      return false;
    }
  });

  const rows = await Promise.all(
    positiveBalances.map(async (item) => {
      const metadata = await alchemyRpc<TokenMetadata>(chainId, "alchemy_getTokenMetadata", [
        item.contractAddress
      ]).catch(() => ({ name: null, symbol: null, decimals: 18 }));
      const decimals = metadata.decimals ?? 18;
      const balance = fromWei(BigInt(item.tokenBalance || "0x0"), decimals);
      const price = await getTokenPriceUsd(item.contractAddress, chainId);
      const numericBalance = Number(balance);
      return {
        id: `${chainId}:${item.contractAddress}`,
        name: metadata.name || "Unknown Token",
        symbol: metadata.symbol || "UNKNOWN",
        balance,
        usdValue: price !== null && Number.isFinite(numericBalance) ? numericBalance * price : 0,
        contractAddress: item.contractAddress.toLowerCase() as HexAddress,
        chainId,
        chainName: getChainName(chainId)
      };
    })
  );

  const sortedRows = rows.sort((a, b) => (b.usdValue || 0) - (a.usdValue || 0));
  return nativeHolding ? [nativeHolding, ...sortedRows] : sortedRows;
}

export async function getTokenHoldings(address: HexAddress, chainId: number): Promise<TokenHolding[]> {
  try {
    return await getPortfolioTokenHoldings(address, [chainId]);
  } catch {
    return getTokenHoldingsFromRpc(address, chainId);
  }
}

export async function getMultichainTokenHoldings(
  address: HexAddress,
  chainIds = dashboardDataChainIds
): Promise<TokenHolding[]> {
  const pharosHolding = await getPharosNativeTokenHolding(address);
  try {
    return appendPharosHolding(await getPortfolioTokenHoldings(address, chainIds), pharosHolding);
  } catch {
    const rows = await Promise.allSettled(chainIds.map((chainId) => getTokenHoldingsFromRpc(address, chainId)));
    const tokens = rows
      .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
      .sort((a, b) => (b.usdValue || 0) - (a.usdValue || 0));
    return appendPharosHolding(tokens, pharosHolding);
  }
}

function appendPharosHolding(tokens: TokenHolding[], pharosHolding: TokenHolding) {
  const withoutDuplicate = tokens.filter((token) => token.chainId !== pharosMainnet.id);
  return [...withoutDuplicate, pharosHolding];
}

export async function getTokenHoldingByContract(params: {
  owner: HexAddress;
  contractAddress: HexAddress;
  chainId: number;
}): Promise<TokenHolding> {
  const contractAddress = params.contractAddress.toLowerCase() as HexAddress;
  const [balanceResult, metadata] = await Promise.all([
    alchemyRpc<{ tokenBalances: TokenBalanceItem[] }>(params.chainId, "alchemy_getTokenBalances", [
      params.owner,
      [contractAddress]
    ]),
    alchemyRpc<TokenMetadata>(params.chainId, "alchemy_getTokenMetadata", [contractAddress])
  ]);

  if (!metadata?.name && !metadata?.symbol) {
    throw new ApiClientError("Token contract is not valid or metadata is unavailable.", 400);
  }

  const rawBalance = balanceResult.tokenBalances?.[0]?.tokenBalance || "0x0";
  const decimals = metadata.decimals ?? 18;
  const balance = fromWei(BigInt(rawBalance), decimals);
  const price = await getTokenPriceUsd(contractAddress, params.chainId);
  const numericBalance = Number(balance);

  return {
    id: `${params.chainId}:${contractAddress}`,
    name: metadata.name || "Unknown Token",
    symbol: metadata.symbol || "UNKNOWN",
    balance,
    usdValue: price !== null && Number.isFinite(numericBalance) ? numericBalance * price : 0,
    contractAddress,
    chainId: params.chainId,
    chainName: getChainName(params.chainId)
  };
}

export async function getNftHoldings(address: HexAddress, chainId: number): Promise<NftHolding[]> {
  const key = requireEnv(env.alchemyApiKey, "NEXT_PUBLIC_ALCHEMY_API_KEY");
  const base = getAlchemyBase(chainId);
  const url = new URL(`${base}/nft/v3/${key}/getNFTsForOwner`);
  url.searchParams.set("owner", address);
  url.searchParams.set("withMetadata", "true");
  url.searchParams.set("pageSize", "100");

  const payload = await requestJson<NftResponse>(url.toString(), undefined, "Alchemy NFT request failed");

  const alchemyRows = (payload.ownedNfts || [])
    .filter((nft) => nft.contract?.address && isHexAddress(nft.contract.address))
    .map((nft) => {
      const contractAddress = nft.contract?.address?.toLowerCase() as HexAddress;
      const imageUrl = normalizeNftImageUrl(
        nft.image?.cachedUrl ||
          nft.image?.pngUrl ||
          nft.image?.thumbnailUrl ||
          nft.image?.originalUrl ||
          nft.media?.[0]?.gateway ||
          nft.media?.[0]?.thumbnail ||
          nft.media?.[0]?.raw ||
          nft.contract?.openSeaMetadata?.imageUrl ||
          nft.collection?.imageUrl ||
          nft.raw?.metadata?.image ||
          nft.raw?.metadata?.image_url ||
          nft.raw?.metadata?.imageUrl
      );

      return {
        id: `${chainId}:${contractAddress}:${nft.tokenId || ""}`,
        collectionName: nft.collection?.name || nft.contract?.name || "Unknown Collection",
        name: nft.name || nft.title || nft.raw?.metadata?.name || `Token ${nft.tokenId || ""}`,
        imageUrl,
        tokenId: nft.tokenId || "",
        contractAddress,
        chainId,
        chainName: getChainName(chainId)
      };
    });

  const openSeaRows = await getOpenSeaNftHoldings(address, chainId).catch(() => []);
  if (openSeaRows.length === 0) return alchemyRows;

  const openSeaById = new Map(
    openSeaRows.map((nft) => [`${nft.contractAddress.toLowerCase()}:${nft.tokenId}`, nft])
  );

  const mergedRows = alchemyRows.map((nft) => {
    const openSeaNft = openSeaById.get(`${nft.contractAddress.toLowerCase()}:${nft.tokenId}`);
    return {
      ...nft,
      collectionName: nft.collectionName || openSeaNft?.collectionName || "Unknown Collection",
      name: nft.name || openSeaNft?.name || `Token ${nft.tokenId}`,
      imageUrl: openSeaNft?.imageUrl || nft.imageUrl
    };
  });

  const alchemyIds = new Set(mergedRows.map((nft) => `${nft.contractAddress.toLowerCase()}:${nft.tokenId}`));
  const openSeaOnlyRows = openSeaRows.filter(
    (nft) => !alchemyIds.has(`${nft.contractAddress.toLowerCase()}:${nft.tokenId}`)
  );

  return [...mergedRows, ...openSeaOnlyRows];
}

export async function getMultichainNftHoldings(
  address: HexAddress,
  chainIds = dashboardDataChainIds
): Promise<NftHolding[]> {
  const rows = await Promise.allSettled(chainIds.map((chainId) => getNftHoldings(address, chainId)));
  return rows.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}

export async function getCustomTokenHolding(params: {
  owner: HexAddress;
  contractAddress: HexAddress;
  chainId: number;
}) {
  return getTokenHoldingByContract(params);
}

export async function getCustomNftHoldings(params: {
  owner: HexAddress;
  contractAddress: HexAddress;
  chainId: number;
}) {
  const holdings = await getNftHoldings(params.owner, params.chainId);
  return holdings.filter((item) => item.contractAddress === params.contractAddress.toLowerCase());
}
