import type { RankCardTheme, WalletJourneyRank, WalletJourneyScoreInput } from "@/types/wallet-journey";

export function calculateWalletJourneyScore(input: WalletJourneyScoreInput) {
  const txScore = Math.min(input.totalTransactions * 4, 1200);
  const ageScore = Math.min(input.walletAgeDays * 1.2, 800);
  const nftScore = Math.min(input.nftCollected * 35, 700);
  const contractScore = Math.min(input.contractsUsed * 12, 600);
  const gasScore = Math.min(input.gasFeeUsedEth * 160, 700);

  return Math.round(txScore + ageScore + nftScore + contractScore + gasScore);
}

export function calculateWalletRank(score: number): WalletJourneyRank {
  if (score > 2000) return "Whale";
  if (score > 700) return "Squid";
  return "Shrimp";
}

export function formatWalletAge(days: number) {
  if (days <= 0) return "0 days";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"}`;
  if (days < 365) {
    const months = days / 30;
    return `${trimDecimal(months)} months`;
  }

  const years = days / 365;
  return `${trimDecimal(years)} years`;
}

export function formatGasFee(value: number, symbol = "ETH") {
  if (!Number.isFinite(value) || value <= 0) return `0 ${symbol}`;
  if (value < 0.000001) return `<0.000001 ${symbol}`;
  if (value < 1) return `${trimDecimal(value, 6)} ${symbol}`;
  return `${trimDecimal(value, 4)} ${symbol}`;
}

export function detectEcosystemFavorite(input: {
  chainId: number;
  chainName: string;
  contractUsage: Map<string, number>;
  pharosActivityCount: number;
}) {
  if (input.chainId === 1672 || input.chainId === 688689 || input.pharosActivityCount > 0) {
    return "Pharos";
  }

  const normalizedChainName = input.chainName && input.chainName !== "Unknown Network" ? input.chainName : "Ethereum";
  if (input.contractUsage.size === 0) return normalizedChainName;

  return normalizedChainName;
}

export function getRankCardTheme(rank: WalletJourneyRank): RankCardTheme {
  if (rank === "Whale") {
    return {
      cardClassName: "border-stone-700 bg-stone-950 text-white",
      badgeClassName: "border-stone-300 bg-white text-stone-950",
      labelClassName: "text-stone-400",
      valueClassName: "text-white",
      dividerClassName: "border-stone-700"
    };
  }

  if (rank === "Squid") {
    return {
      cardClassName: "border-stone-700 bg-stone-800 text-white",
      badgeClassName: "border-stone-300 bg-stone-100 text-stone-950",
      labelClassName: "text-stone-300",
      valueClassName: "text-white",
      dividerClassName: "border-stone-600"
    };
  }

  return {
    cardClassName: "border-stone-300 bg-stone-100 text-stone-950",
    badgeClassName: "border-stone-400 bg-white text-stone-950",
    labelClassName: "text-stone-500",
    valueClassName: "text-stone-950",
    dividerClassName: "border-stone-300"
  };
}

function trimDecimal(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    minimumFractionDigits: 0
  }).format(value);
}