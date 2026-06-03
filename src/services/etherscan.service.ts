import { dashboardDataChainIds, getChainName } from "@/config/chains";
import { env } from "@/config/env";
import { ApiClientError, requireEnv, requestJson } from "@/services/api-client";
import type { HexAddress, WalletActivityMetrics, WalletTransaction } from "@/types";
import { fromWei, isHexAddress } from "@/utils/format";

type EtherscanTx = {
  hash: string;
  functionName?: string;
  methodId?: string;
  value: string;
  gasUsed: string;
  gasPrice: string;
  isError: "0" | "1";
  txreceipt_status?: "0" | "1";
  timeStamp: string;
  blockNumber: string;
  from: HexAddress;
  to: HexAddress | "";
};

type EtherscanResponse<T> = {
  status: string;
  message: string;
  result: T;
};

export const WALLET_ANALYTICS_OFFSET_PER_CHAIN = 1000;

export async function getWalletTransactions(params: {
  address: HexAddress;
  chainId?: number;
  page?: number;
  offset?: number;
  sort?: "asc" | "desc";
}): Promise<WalletTransaction[]> {
  const chainId = params.chainId || 1;
  const rows = await fetchEtherscanTransactions({
    ...params,
    chainId
  });

  return rows.map((tx) => normalizeWalletTransaction(tx, chainId));
}

export async function getMultichainWalletTransactions(params: {
  address: HexAddress;
  chainIds?: number[];
  offsetPerChain?: number;
  sort?: "asc" | "desc";
}): Promise<WalletTransaction[]> {
  const chainIds = params.chainIds?.length ? params.chainIds : dashboardDataChainIds;
  const settled = await Promise.allSettled(
    chainIds.map(async (chainId) => {
      const rows = await fetchEtherscanTransactions({
        address: params.address,
        chainId,
        page: 1,
        offset: params.offsetPerChain || WALLET_ANALYTICS_OFFSET_PER_CHAIN,
        sort: params.sort || "desc"
      });
      return rows.map((tx) => normalizeWalletTransaction(tx, chainId));
    })
  );

  return settled
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function getMultichainWalletActivityMetrics(params: {
  address: HexAddress;
  chainIds?: number[];
  offsetPerChain?: number;
}): Promise<{ transactions: WalletTransaction[]; metrics: WalletActivityMetrics }> {
  const transactions = await getMultichainWalletTransactions({
    address: params.address,
    chainIds: params.chainIds,
    offsetPerChain: params.offsetPerChain || WALLET_ANALYTICS_OFFSET_PER_CHAIN,
    sort: "desc"
  });

  return {
    transactions,
    metrics: calculateWalletActivityMetrics(transactions, params.address)
  };
}

export function calculateWalletActivityMetrics(
  transactions: WalletTransaction[],
  walletAddress?: HexAddress
): WalletActivityMetrics {
  const timestamps = transactions
    .map((tx) => new Date(tx.timestamp).getTime())
    .filter((value) => Number.isFinite(value) && value > 0)
    .sort((a, b) => a - b);
  const firstActivity = timestamps[0];
  const walletAgeDays = firstActivity ? Math.max(1, Math.ceil((Date.now() - firstActivity) / 86_400_000)) : 0;
  const activeDays = new Set(timestamps.map((value) => new Date(value).toISOString().slice(0, 10))).size;
  const failedTransactions = transactions.filter((tx) => tx.status === "failed").length;
  const successTransactions = transactions.filter((tx) => tx.status === "success").length;
  const recentActivity = timestamps.filter((timestamp) => Date.now() - timestamp <= 7 * 86_400_000).length;
  const totalGasUsed = transactions.reduce((sum, tx) => sum + safeBigInt(tx.gasUsed), 0n).toString();
  const totalGasFeeNative = transactions.reduce((sum, tx) => sum + Number(tx.gasFeeNative || 0), 0);
  const uniqueContracts = collectUniqueContracts(transactions, walletAddress);
  const favoriteChainId = detectFavoriteChainId(transactions);

  return {
    totalTransactions: transactions.length,
    successTransactions,
    failedTransactions,
    walletAgeDays,
    activeDays,
    transactionFrequency: walletAgeDays > 0 ? transactions.length / walletAgeDays : 0,
    totalGasUsed,
    totalGasFeeNative,
    recentActivity,
    uniqueContractsInteracted: uniqueContracts.size,
    favoriteChainId,
    favoriteChainName: getChainName(favoriteChainId)
  };
}

async function fetchEtherscanTransactions(params: {
  address: HexAddress;
  chainId: number;
  page?: number;
  offset?: number;
  sort?: "asc" | "desc";
}) {
  const key = requireEnv(process.env.ETHERSCAN_API_KEY || env.etherscanApiKey, "ETHERSCAN_API_KEY");
  const url = new URL(normalizeEtherscanBaseUrl(env.etherscanBaseUrl));
  url.searchParams.set("chainid", String(params.chainId));
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "txlist");
  url.searchParams.set("address", params.address);
  url.searchParams.set("startblock", "0");
  url.searchParams.set("endblock", "99999999");
  url.searchParams.set("page", String(params.page || 1));
  url.searchParams.set("offset", String(params.offset || 50));
  url.searchParams.set("sort", params.sort || "desc");
  url.searchParams.set("apikey", key);

  const payload = await requestJson<EtherscanResponse<EtherscanTx[] | string>>(
    url.toString(),
    undefined,
    "Etherscan transaction request failed"
  );

  if (payload.status === "0" && payload.message !== "No transactions found") {
    const detail = typeof payload.result === "string" ? payload.result : payload.message;
    throw new ApiClientError(detail || "Etherscan returned an error.", 502, payload);
  }

  return Array.isArray(payload.result) ? payload.result : [];
}

function normalizeWalletTransaction(tx: EtherscanTx, chainId: number): WalletTransaction {
  const gasFeeWei = safeBigInt(tx.gasUsed) * safeBigInt(tx.gasPrice);

  return {
    hash: tx.hash,
    method: tx.functionName?.split("(")[0] || tx.methodId || "Transfer",
    value: fromWei(tx.value || "0"),
    gasUsed: tx.gasUsed || "0",
    gasFeeNative: fromWei(gasFeeWei),
    status: tx.isError === "1" || tx.txreceipt_status === "0" ? "failed" : "success",
    timestamp: new Date(Number(tx.timeStamp) * 1000).toISOString(),
    blockNumber: tx.blockNumber,
    from: tx.from,
    to: tx.to || null,
    chainId,
    chainName: getChainName(chainId)
  };
}

function normalizeEtherscanBaseUrl(baseUrl: string) {
  if (baseUrl.includes("api.etherscan.io/api")) {
    return "https://api.etherscan.io/v2/api";
  }
  return baseUrl;
}

function safeBigInt(value?: string) {
  try {
    return BigInt(value || "0");
  } catch {
    return 0n;
  }
}

function collectUniqueContracts(transactions: WalletTransaction[], walletAddress?: HexAddress) {
  const wallet = walletAddress?.toLowerCase();
  const contracts = new Set<string>();

  transactions.forEach((tx) => {
    const to = tx.to?.toLowerCase();
    if (!to || !isHexAddress(to) || to === wallet) return;
    contracts.add(`${tx.chainId || 1}:${to}`);
  });

  return contracts;
}

function detectFavoriteChainId(transactions: WalletTransaction[]) {
  const counts = new Map<number, number>();
  transactions.forEach((tx) => {
    const chainId = tx.chainId || 1;
    counts.set(chainId, (counts.get(chainId) || 0) + 1);
  });

  return (
    Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    dashboardDataChainIds[0] ||
    1
  );
}

export function calculateGasFeeEth(transactions: Array<{ gasUsed: string; gasPrice?: string }>) {
  return transactions.reduce((total, tx) => {
    const gasUsed = BigInt(tx.gasUsed || "0");
    const gasPrice = BigInt(tx.gasPrice || "0");
    return total + Number(fromWei(gasUsed * gasPrice));
  }, 0);
}
