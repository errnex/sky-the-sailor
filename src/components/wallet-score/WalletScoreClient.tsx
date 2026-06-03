"use client";

import { RefreshCw } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { useWalletScore } from "@/hooks/useTransactions";
import { formatNumber, toPercent } from "@/utils/format";

export function WalletScoreClient() {
  const { score, data, error, isLoading, refresh } = useWalletScore();
  const chartData = [
    { name: "Transactions", value: score.totalTransactions },
    { name: "Active Days", value: score.activeDays },
    { name: "Wallet Age", value: score.walletAgeDays },
    { name: "Gas Used", value: Number(score.totalGasUsed) }
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4">
        <Panel>
          <p className="text-sm text-stone-600">Total Score</p>
          <p className="mt-2 text-3xl font-semibold text-stone-950">{formatNumber(score.totalScore, 0)}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-stone-600">Rank</p>
          <p className="mt-2 text-3xl font-semibold text-stone-950">{score.rank}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-stone-600">Transactions</p>
          <p className="mt-2 text-3xl font-semibold text-stone-950">{formatNumber(score.totalTransactions, 0)}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-stone-600">Active Days</p>
          <p className="mt-2 text-3xl font-semibold text-stone-950">{formatNumber(score.activeDays, 0)}</p>
        </Panel>
      </div>

      {error && <EmptyState title="Wallet score source returned an error." description={error} />}

      <Panel
        title="Wallet Score Engine"
        description="Score is calculated from live multichain transaction count, frequency, gas usage, wallet age, and on-chain activity."
        action={
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={isLoading}>
            <RefreshCw className="h-4 w-4" />
            {isLoading ? "Refreshing" : "Refresh"}
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-stone-900">Progress to next rank</span>
              <span className="text-stone-600">{toPercent(score.progressToNextRank)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full bg-stone-900" style={{ width: toPercent(score.progressToNextRank) }} />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <Stat label="Total Gas Used" value={formatNumber(score.totalGasUsed, 0)} />
            <Stat label="Wallet Age" value={`${formatNumber(score.walletAgeDays, 0)} days`} />
            <Stat label="Active Days" value={formatNumber(score.activeDays, 0)} />
            <Stat label="Loaded Tx" value={formatNumber(data.length, 0)} />
          </div>
        </div>
      </Panel>

      <Panel title="Score Inputs" description="Realtime multichain transaction analytics loaded from Etherscan V2.">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid stroke="#e7e5e4" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#57534e", fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "#57534e", fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: "#f5f5f4" }} />
              <Bar dataKey="value" fill="#292524" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
      <p className="text-xs uppercase text-stone-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-950">{value}</p>
    </div>
  );
}
