import { WalletRankBadge } from "@/components/wallet-journey/WalletRankBadge";
import { cn } from "@/lib/cn";
import type { WalletJourneyRank } from "@/types/wallet-journey";
import { getRankCardTheme } from "@/utils/wallet-journey-score";

const ranks: WalletJourneyRank[] = ["Shrimp", "Squid", "Whale"];

export function RankThemePreview({ activeRank }: { activeRank: WalletJourneyRank }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {ranks.map((rank) => {
        const theme = getRankCardTheme(rank);
        return (
          <div key={rank} className={cn("rounded-lg border p-4", theme.cardClassName, activeRank === rank && "ring-2 ring-stone-400")}>
            <WalletRankBadge rank={rank} />
            <p className={cn("mt-3 text-sm", theme.labelClassName)}>
              {rank === "Shrimp" && "New wallet profile"}
              {rank === "Squid" && "Active wallet profile"}
              {rank === "Whale" && "High activity profile"}
            </p>
          </div>
        );
      })}
    </div>
  );
}