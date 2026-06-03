import { calculateWalletActivityMetrics } from "@/services/etherscan.service";
import type { WalletActivityMetrics, WalletScore, WalletTransaction } from "@/types";

export function calculateWalletScore(input: WalletTransaction[] | WalletActivityMetrics): WalletScore {
  const metrics = Array.isArray(input) ? calculateWalletActivityMetrics(input) : input;
  const totalTransactions = metrics.totalTransactions;
  const walletAgeDays = metrics.walletAgeDays;
  const activeDays = metrics.activeDays;
  const totalGasFeeEth = metrics.totalGasFeeNative;
  const totalGasUsed = metrics.totalGasUsed;

  const txScore = Math.min(totalTransactions * 8, 350);
  const frequencyScore = Math.min(activeDays * 15, 250);
  const gasScore = Math.min(totalGasFeeEth * 20, 200);
  const ageScore = Math.min(walletAgeDays * 1.2, 200);
  const totalScore = Math.round(txScore + frequencyScore + gasScore + ageScore);

  const rank = totalScore > 500 ? "Whale" : totalScore > 100 ? "Squid" : "Shrimp";
  const nextTarget = rank === "Shrimp" ? 101 : rank === "Squid" ? 501 : totalScore;
  const previousTarget = rank === "Shrimp" ? 0 : rank === "Squid" ? 101 : 501;
  const progressToNextRank =
    rank === "Whale" ? 100 : ((totalScore - previousTarget) / (nextTarget - previousTarget)) * 100;

  return {
    totalScore,
    rank,
    totalTransactions,
    totalGasFeeEth,
    totalGasUsed,
    walletAgeDays,
    activeDays,
    progressToNextRank
  };
}
