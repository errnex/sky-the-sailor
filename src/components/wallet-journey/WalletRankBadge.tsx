import { cn } from "@/lib/cn";
import type { WalletJourneyRank } from "@/types/wallet-journey";
import { getRankCardTheme } from "@/utils/wallet-journey-score";

export function WalletRankBadge({ rank }: { rank: WalletJourneyRank }) {
  const theme = getRankCardTheme(rank);

  return (
    <span className={cn("inline-flex h-7 items-center rounded-full border px-3 text-xs font-semibold", theme.badgeClassName)}>
      {rank}
    </span>
  );
}