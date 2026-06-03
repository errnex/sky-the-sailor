import { Panel } from "@/components/ui/Panel";
import { WalletRankBadge } from "@/components/wallet-journey/WalletRankBadge";
import type { WalletJourneyCardData } from "@/types/wallet-journey";
import { formatNumber } from "@/utils/format";

export function WalletJourneyStats({ data }: { data: WalletJourneyCardData }) {
  const items = [
    ["Score", formatNumber(data.score, 0)],
    ["Transactions", formatNumber(data.totalTransactions, 0)],
    ["Active Days", formatNumber(data.activeDays, 0)],
    ["NFT Collected", formatNumber(data.nftCollected, 0)],
    ["Contracts Used", formatNumber(data.contractsUsed, 0)],
    ["Gas Used", formatNumber(data.totalGasUsed, 0)],
    ["Favorite", data.ecosystemFavorite]
  ];

  return (
    <Panel title="Journey Stats" action={<WalletRankBadge rank={data.rank} />}>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-md border border-stone-200 bg-stone-50 p-3">
            <p className="text-xs uppercase text-stone-500">{label}</p>
            <p className="mt-1 text-lg font-semibold text-stone-950">{value}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}
