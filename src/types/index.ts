export type HexAddress = `0x${string}`;

export type SupportedChain = {
  id: number;
  name: string;
  slug: string;
  alchemyNetwork?: string;
  etherscanBaseUrl?: string;
};

export type ApiErrorShape = {
  message: string;
  status?: number;
  details?: unknown;
};

export type TokenHolding = {
  id: string;
  name: string;
  symbol: string;
  balance: string;
  usdValue: number | null;
  contractAddress: HexAddress;
  chainId: number;
  chainName?: string;
};

export type NftHolding = {
  id: string;
  collectionName: string;
  name: string;
  imageUrl: string | null;
  tokenId: string;
  contractAddress: HexAddress;
  chainId: number;
  chainName?: string;
};

export type CustomAssetKind = "token" | "nft";

export type CustomAsset = {
  id: string;
  kind: CustomAssetKind;
  contractAddress: HexAddress;
  chainId: number;
  name?: string;
  symbol?: string;
  balance?: string;
  usdValue?: number | null;
  createdAt: string;
};

export type WalletTransaction = {
  hash: string;
  method: string;
  value: string;
  gasUsed: string;
  gasFeeNative?: string;
  status: "success" | "failed" | "pending" | "unknown";
  timestamp: string;
  blockNumber: string;
  from: HexAddress;
  to: HexAddress | null;
  chainId?: number;
  chainName?: string;
};

export type WalletActivityMetrics = {
  totalTransactions: number;
  successTransactions: number;
  failedTransactions: number;
  walletAgeDays: number;
  activeDays: number;
  transactionFrequency: number;
  totalGasUsed: string;
  totalGasFeeNative: number;
  recentActivity: number;
  uniqueContractsInteracted: number;
  favoriteChainId: number;
  favoriteChainName: string;
};

export type PharosTransaction = {
  hash: string;
  walletAddress: HexAddress;
  status: "success" | "failed" | "pending" | "unknown";
  blockNumber: string;
  value: string;
  timestamp: string;
};

export type WalletScore = {
  totalScore: number;
  rank: "Shrimp" | "Squid" | "Whale";
  totalTransactions: number;
  totalGasFeeEth: number;
  totalGasUsed: string;
  walletAgeDays: number;
  activeDays: number;
  progressToNextRank: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type XContribution = {
  username: string;
  accountCreatedDate: string;
  followers: number;
  following: number;
  totalPosts: number;
};

export type DiscordContribution = {
  username: string;
  totalMessages: number;
  rank: "Shrimp" | "Squid" | "Whale";
};

export type DashboardContext = {
  walletAddress: HexAddress;
  portfolio: {
    tokens: TokenHolding[];
    nfts: NftHolding[];
  };
  walletScore: WalletScore | null;
  transactionHistory: WalletTransaction[];
};
