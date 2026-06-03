"use client";

import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { WalletJourneyCardData } from "@/types/wallet-journey";
import { formatNumber } from "@/utils/format";

export function ShareToXButton({ data }: { data: WalletJourneyCardData }) {
  function handleShare() {
    const caption = [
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

    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Button variant="primary" size="sm" onClick={handleShare}>
      <Send className="h-4 w-4" />
      Share to X
    </Button>
  );
}