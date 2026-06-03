"use client";

import { forwardRef } from "react";
import { WalletRankBadge } from "@/components/wallet-journey/WalletRankBadge";
import { cn } from "@/lib/cn";
import type { WalletJourneyCardData } from "@/types/wallet-journey";
import { formatDateTime, formatNumber, shortenAddress } from "@/utils/format";
import { getRankCardTheme } from "@/utils/wallet-journey-score";

type WalletJourneyCardProps = {
  data: WalletJourneyCardData;
};

export const WalletJourneyCard = forwardRef<HTMLDivElement, WalletJourneyCardProps>(({ data }, ref) => {
  const theme = getRankCardTheme(data.rank);
  const stats = [
    ["Wallet", shortenAddress(data.walletAddress)],
    ["Age", data.walletAge],
    ["Transactions", formatNumber(data.totalTransactions, 0)],
    ["Active Days", formatNumber(data.activeDays, 0)],
    ["NFT Collected", formatNumber(data.nftCollected, 0)],
    ["Contracts Used", formatNumber(data.contractsUsed, 0)],
    ["Gas Used", formatNumber(data.totalGasUsed, 0)],
    ["Favorite Ecosystem", data.ecosystemFavorite],
    ["Generated Date", formatDateTime(data.generatedAt)]
  ];

  return (
    <div
      ref={ref}
      className={cn("w-full max-w-[720px] rounded-lg border p-6 shadow-line", theme.cardClassName)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className={cn("text-xs uppercase tracking-normal", theme.labelClassName)}>Sailor Wallet Journey</p>
          <h2 className={cn("mt-2 text-2xl font-semibold", theme.valueClassName)}>My Wallet Journey</h2>
          <p className={cn("mt-1 text-sm", theme.labelClassName)}>Generated from real on-chain activity</p>
        </div>
        <WalletRankBadge rank={data.rank} />
      </div>

      <div className={cn("my-5 border-t", theme.dividerClassName)} />

      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <p className={cn("text-xs uppercase tracking-normal", theme.labelClassName)}>{label}</p>
            <p className={cn("mt-1 break-words text-lg font-semibold", theme.valueClassName)}>{value}</p>
          </div>
        ))}
      </div>

      <div className={cn("my-5 border-t", theme.dividerClassName)} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={cn("text-xs uppercase tracking-normal", theme.labelClassName)}>Score</p>
          <p className={cn("mt-1 text-3xl font-semibold", theme.valueClassName)}>{formatNumber(data.score, 0)}</p>
        </div>
        <p className={cn("text-xs", theme.labelClassName)}>Powered by real-time wallet data</p>
      </div>
    </div>
  );
});

WalletJourneyCard.displayName = "WalletJourneyCard";
