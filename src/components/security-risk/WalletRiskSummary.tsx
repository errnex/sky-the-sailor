import { Panel } from "@/components/ui/Panel";
import { RiskBadge } from "@/components/security-risk/RiskBadge";
import type { WalletRisk } from "@/types/security-risk";
import { formatNumber } from "@/utils/format";

export function WalletRiskSummary({ walletRisk }: { walletRisk: WalletRisk }) {
  const items = [
    ["Risk Score", `${walletRisk.riskScore}/100`],
    ["Wallet Age", `${formatNumber(walletRisk.walletAgeDays, 0)} days`],
    ["Total Transactions", formatNumber(walletRisk.totalTransactions, 0)],
    ["Success Transactions", formatNumber(walletRisk.successTransactions, 0)],
    ["Failed Transactions", formatNumber(walletRisk.failedTransactions, 0)],
    ["Unique Contracts", formatNumber(walletRisk.uniqueContractsInteracted, 0)],
    ["Active Days", formatNumber(walletRisk.activeDays, 0)],
    ["Frequency", `${formatNumber(walletRisk.transactionFrequency, 2)} tx/day`],
    ["Recent 7 Days", formatNumber(walletRisk.recentActivity, 0)],
    ["Total Gas Used", formatNumber(walletRisk.totalGasUsed, 0)]
  ];

  return (
    <Panel title="Wallet Risk Analysis" action={<RiskBadge level={walletRisk.riskLevel} />}>
      <div className="grid gap-3 md:grid-cols-5">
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