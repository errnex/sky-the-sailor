import type { HexAddress } from "@/types";

export type WalletJourneyRank = "Shrimp" | "Squid" | "Whale";

export type WalletJourneyCardData = {
  walletAddress: HexAddress;
  walletAge: string;
  walletAgeDays: number;
  totalTransactions: number;
  activeDays: number;
  nftCollected: number;
  contractsUsed: number;
  rank: WalletJourneyRank;
  score: number;
  gasFeeUsed: string;
  gasFeeUsedEth: number;
  totalGasUsed: string;
  ecosystemFavorite: string;
  generatedAt: string;
  chainId: number;
  chainName: string;
};

export type WalletJourneyRequest = {
  walletAddress: HexAddress;
  chainId?: number;
};

export type WalletJourneyScoreInput = {
  totalTransactions: number;
  walletAgeDays: number;
  nftCollected: number;
  contractsUsed: number;
  gasFeeUsedEth: number;
};

export type RankCardTheme = {
  cardClassName: string;
  badgeClassName: string;
  labelClassName: string;
  valueClassName: string;
  dividerClassName: string;
};
