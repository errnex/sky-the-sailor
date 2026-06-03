import { env } from "@/config/env";
import type { WalletJourneyCardData } from "@/types/wallet-journey";
import { formatNumber } from "@/utils/format";

export function generateWalletJourneyShareCaption(data: WalletJourneyCardData) {
  return [
    "I just generated my Web3 Journey Card.",
    "",
    `Rank: ${data.rank}`,
    `Transactions: ${formatNumber(data.totalTransactions, 0)}`,
    `NFTs: ${formatNumber(data.nftCollected, 0)}`,
    `Contracts Used: ${formatNumber(data.contractsUsed, 0)}`,
    `Favorite Ecosystem: ${data.ecosystemFavorite}`,
    "",
    "Generated from real on-chain activity."
  ].join("\n");
}

export function buildXIntentUrl(caption: string) {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`;
}

export function isXOAuthConfigured() {
  return Boolean(env.xApiKey && env.xApiSecret && env.xAccessToken && env.xAccessSecret);
}

export async function shareWalletJourneyImageToX() {
  if (!isXOAuthConfigured()) {
    throw new Error("X OAuth credentials are not configured. Falling back to X intent is required.");
  }

  throw new Error("Direct X media upload is reserved for the OAuth implementation layer.");
}