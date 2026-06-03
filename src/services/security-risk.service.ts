import { alchemyNetworkByChainId, dashboardDataChainIds, getChainName } from "@/config/chains";
import { env } from "@/config/env";
import { ApiClientError, requestJson } from "@/services/api-client";
import { getMultichainWalletActivityMetrics } from "@/services/etherscan.service";
import type { HexAddress } from "@/types";
import type { SecurityRiskResponse, TokenApproval } from "@/types/security-risk";
import {
  buildApprovalSummary,
  calculateApprovalRisk,
  calculateWalletRiskScore,
  generateRiskExplanation
} from "@/utils/risk-score";
import { fromWei, isHexAddress } from "@/utils/format";

type EtherscanTx = {
  hash: string;
  from: string;
  to: string;
  contractAddress?: string;
  tokenName?: string;
  tokenSymbol?: string;
  tokenDecimal?: string;
  value: string;
  gasUsed: string;
  isError?: "0" | "1";
  txreceipt_status?: "0" | "1";
  timeStamp: string;
  input?: string;
};

type EtherscanResponse<T> = {
  status: string;
  message: string;
  result: T;
};

type AlchemyRpcResponse<T> = {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
};

type TokenMetadata = {
  name?: string | null;
  symbol?: string | null;
  decimals?: number | null;
};

type TokenTransfer = {
  contractAddress: HexAddress;
  tokenName: string;
  tokenSymbol: string;
  decimals: number;
};

type ChainSecurityScan = {
  chainId: number;
  transactions: EtherscanTx[];
  approvals: TokenApproval[];
  spenderCount: number;
};

const ERC20_ALLOWANCE_SELECTOR = "0xdd62ed3e";
const ERC20_APPROVE_SELECTOR = "0x095ea7b3";
const SECURITY_SCAN_LIMITS = {
  maxTokens: 20,
  maxSpenders: 30,
  maxAllowanceCalls: 300
};

export async function getSecurityRiskAnalysis(params: {
  walletAddress: HexAddress;
  chainId?: number;
  chainIds?: number[];
}): Promise<SecurityRiskResponse> {
  const chainIds = params.chainIds?.length ? params.chainIds : dashboardDataChainIds;
  const [activity, scans] = await Promise.all([
    getMultichainWalletActivityMetrics({
      address: params.walletAddress,
      chainIds
    }),
    Promise.allSettled(chainIds.map((chainId) => getSecurityRiskForChain(params.walletAddress, chainId)))
  ]);
  const successfulScans = scans
    .map((scan) => (scan.status === "fulfilled" ? scan.value : null))
    .filter((scan): scan is ChainSecurityScan => Boolean(scan));

  const approvals = successfulScans.flatMap((scan) => scan.approvals);
  const approvalSummary = buildApprovalSummary(approvals);
  const metrics = activity.metrics;

  const walletRisk = calculateWalletRiskScore({
    totalTransactions: metrics.totalTransactions,
    failedTransactions: metrics.failedTransactions,
    uniqueContractsInteracted: metrics.uniqueContractsInteracted,
    walletAgeDays: metrics.walletAgeDays,
    activeDays: metrics.activeDays,
    unlimitedApprovalCount: approvalSummary.unlimitedApprovals,
    recentActivity: metrics.recentActivity,
    totalGasUsed: metrics.totalGasUsed
  });

  return {
    walletAddress: params.walletAddress,
    approvalSummary,
    approvals,
    walletRisk,
    riskExplanation: generateRiskExplanation(walletRisk, approvalSummary)
  };
}

async function getSecurityRiskForChain(walletAddress: HexAddress, chainId: number): Promise<ChainSecurityScan> {
  const [transactions, tokenTransfers] = await Promise.all([
    fetchWalletTransactions(walletAddress, chainId),
    fetchErc20TokenTransfers(walletAddress, chainId)
  ]);

  const approvalEvents = detectApprovalCalls(transactions);
  const spenders = detectSpenderContracts(walletAddress, transactions, approvalEvents).slice(
    0,
    SECURITY_SCAN_LIMITS.maxSpenders
  );
  const tokens = mergeTokenSources(tokenTransfers, approvalEvents).slice(0, SECURITY_SCAN_LIMITS.maxTokens);
  const approvals = await detectTokenApprovals({
    walletAddress,
    chainId,
    tokens,
    spenders,
    transactions
  });

  return {
    chainId,
    transactions,
    approvals,
    spenderCount: spenders.length
  };
}

async function fetchWalletTransactions(address: HexAddress, chainId: number) {
  return fetchEtherscanAccountAction<EtherscanTx[]>({
    address,
    chainId,
    action: "txlist",
    offset: 500
  });
}

async function fetchErc20TokenTransfers(address: HexAddress, chainId: number) {
  return fetchEtherscanAccountAction<EtherscanTx[]>({
    address,
    chainId,
    action: "tokentx",
    offset: 500
  });
}

async function fetchEtherscanAccountAction<T>(params: {
  address: HexAddress;
  chainId: number;
  action: "txlist" | "tokentx";
  offset: number;
}) {
  const apiKey = process.env.ETHERSCAN_API_KEY || env.etherscanApiKey;
  if (!apiKey) {
    throw new ApiClientError("ETHERSCAN_API_KEY or NEXT_PUBLIC_ETHERSCAN_API_KEY is not configured.", 400);
  }

  const baseUrl = normalizeEtherscanBaseUrl(env.etherscanBaseUrl || "https://api.etherscan.io/v2/api");
  const url = new URL(baseUrl);
  url.searchParams.set("chainid", String(params.chainId));
  url.searchParams.set("module", "account");
  url.searchParams.set("action", params.action);
  url.searchParams.set("address", params.address);
  url.searchParams.set("startblock", "0");
  url.searchParams.set("endblock", "99999999");
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", String(params.offset));
  url.searchParams.set("sort", "desc");
  url.searchParams.set("apikey", apiKey);

  const payload = await requestJson<EtherscanResponse<T | string>>(
    url.toString(),
    undefined,
    "Etherscan security request failed"
  );

  if (payload.status === "0" && payload.message !== "No transactions found") {
    const detail = typeof payload.result === "string" ? payload.result : payload.message;
    throw new ApiClientError(detail || "Etherscan returned an error.", 502, payload);
  }

  return Array.isArray(payload.result) ? (payload.result as T) : ([] as T);
}

function detectSpenderContracts(
  walletAddress: HexAddress,
  transactions: EtherscanTx[],
  approvalEvents: Array<{ spender: HexAddress }>
) {
  const wallet = walletAddress.toLowerCase();
  const counts = new Map<HexAddress, number>();

  approvalEvents.forEach((event) => {
    counts.set(event.spender, (counts.get(event.spender) || 0) + 5);
  });

  transactions.forEach((tx) => {
    const to = tx.to?.toLowerCase();
    if (!to || !isHexAddress(to) || to === wallet) return;
    counts.set(to as HexAddress, (counts.get(to as HexAddress) || 0) + 1);
  });

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([spender]) => spender);
}

function mergeTokenSources(
  transfers: EtherscanTx[],
  approvalEvents: Array<{ tokenContract: HexAddress }>
): TokenTransfer[] {
  const tokens = new Map<string, TokenTransfer>();

  transfers.forEach((transfer) => {
    const contractAddress = transfer.contractAddress?.toLowerCase();
    if (!contractAddress || !isHexAddress(contractAddress)) return;
    if (tokens.has(contractAddress)) return;

    tokens.set(contractAddress, {
      contractAddress: contractAddress as HexAddress,
      tokenName: transfer.tokenName || "Unknown Token",
      tokenSymbol: transfer.tokenSymbol || "UNKNOWN",
      decimals: Number(transfer.tokenDecimal || 18)
    });
  });

  approvalEvents.forEach((event) => {
    if (tokens.has(event.tokenContract)) return;
    tokens.set(event.tokenContract, {
      contractAddress: event.tokenContract,
      tokenName: "Unknown Token",
      tokenSymbol: "UNKNOWN",
      decimals: 18
    });
  });

  return Array.from(tokens.values());
}

function detectApprovalCalls(transactions: EtherscanTx[]) {
  return transactions
    .map((tx) => {
      const input = tx.input || "";
      const tokenContract = tx.to?.toLowerCase();
      if (!input.startsWith(ERC20_APPROVE_SELECTOR) || !tokenContract || !isHexAddress(tokenContract)) return null;
      const spender = `0x${input.slice(34, 74)}`.toLowerCase();
      if (!isHexAddress(spender)) return null;
      return {
        tokenContract: tokenContract as HexAddress,
        spender: spender as HexAddress
      };
    })
    .filter((event): event is { tokenContract: HexAddress; spender: HexAddress } => Boolean(event));
}

async function detectTokenApprovals(params: {
  walletAddress: HexAddress;
  chainId: number;
  tokens: TokenTransfer[];
  spenders: HexAddress[];
  transactions: EtherscanTx[];
}) {
  const approvals: TokenApproval[] = [];
  let callCount = 0;

  for (const token of params.tokens) {
    const metadata = await fetchAlchemyTokenMetadata(params.chainId, token.contractAddress).catch(() => null);
    const decimals = metadata?.decimals ?? token.decimals;
    const tokenName = metadata?.name || token.tokenName;
    const tokenSymbol = metadata?.symbol || token.tokenSymbol;

    for (const spender of params.spenders) {
      if (callCount >= SECURITY_SCAN_LIMITS.maxAllowanceCalls) return approvals;
      callCount += 1;

      const rawAllowance = await fetchTokenAllowance({
        chainId: params.chainId,
        tokenContract: token.contractAddress,
        owner: params.walletAddress,
        spender
      }).catch(() => "0");

      if (rawAllowance === "0") continue;

      const spenderUsageCount = params.transactions.filter((tx) => tx.to?.toLowerCase() === spender).length;
      const failedTransactionsWithSpender = params.transactions.filter(
        (tx) => tx.to?.toLowerCase() === spender && isFailedTransaction(tx)
      ).length;
      const risk = calculateApprovalRisk({
        rawAllowance,
        spenderUsageCount,
        failedTransactionsWithSpender
      });

      approvals.push({
        id: `${params.chainId}:${token.contractAddress}:${spender}`,
        tokenName,
        tokenSymbol,
        tokenContractAddress: token.contractAddress,
        spenderContractAddress: spender,
        allowanceAmount: formatAllowance(rawAllowance, decimals),
        rawAllowance,
        ...risk,
        estimated: true,
        chainId: params.chainId,
        chainName: getChainName(params.chainId)
      });
    }
  }

  return approvals;
}

async function fetchAlchemyTokenMetadata(chainId: number, contractAddress: HexAddress) {
  return alchemyRpc<TokenMetadata>(chainId, "alchemy_getTokenMetadata", [contractAddress]);
}

async function fetchTokenAllowance(params: {
  chainId: number;
  tokenContract: HexAddress;
  owner: HexAddress;
  spender: HexAddress;
}) {
  const encodedOwner = params.owner.toLowerCase().replace("0x", "").padStart(64, "0");
  const encodedSpender = params.spender.toLowerCase().replace("0x", "").padStart(64, "0");
  const data = `${ERC20_ALLOWANCE_SELECTOR}${encodedOwner}${encodedSpender}`;
  const result = await alchemyRpc<string>(params.chainId, "eth_call", [
    {
      to: params.tokenContract,
      data
    },
    "latest"
  ]);

  return BigInt(result || "0x0").toString();
}

async function alchemyRpc<T>(chainId: number, method: string, params: unknown[]) {
  const rpcUrl = getAlchemyRpcUrl(chainId);
  const payload = await requestJson<AlchemyRpcResponse<T>>(
    rpcUrl,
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
    `Alchemy ${method} request failed`
  );

  if (payload.error) {
    throw new ApiClientError(payload.error.message, 502, payload.error);
  }

  return payload.result as T;
}

function getAlchemyRpcUrl(chainId: number) {
  if (process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL) return process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL;

  const apiKey = env.alchemyApiKey;
  if (!apiKey) {
    throw new ApiClientError("NEXT_PUBLIC_ALCHEMY_API_KEY is not configured. Add it to .env.local.", 400);
  }

  const network = alchemyNetworkByChainId[chainId];
  if (!network) throw new ApiClientError("Network is not supported for security risk scan.", 400);

  return `https://${network}.g.alchemy.com/v2/${apiKey}`;
}

function isFailedTransaction(tx: EtherscanTx) {
  return tx.isError === "1" || tx.txreceipt_status === "0";
}

function formatAllowance(rawAllowance: string, decimals: number) {
  try {
    return fromWei(BigInt(rawAllowance), decimals);
  } catch {
    return rawAllowance;
  }
}

function normalizeEtherscanBaseUrl(baseUrl: string) {
  if (baseUrl.includes("api.etherscan.io/api")) {
    return "https://api.etherscan.io/v2/api";
  }

  return baseUrl;
}
