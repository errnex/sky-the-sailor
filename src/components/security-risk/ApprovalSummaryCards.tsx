import { Panel } from "@/components/ui/Panel";
import type { ApprovalSummary } from "@/types/security-risk";
import { formatNumber } from "@/utils/format";

export function ApprovalSummaryCards({ summary }: { summary: ApprovalSummary }) {
  const items = [
    ["Total Approved Contracts", summary.totalApprovedContracts],
    ["Unlimited Approvals", summary.unlimitedApprovals],
    ["High Risk Approvals", summary.highRiskApprovals],
    ["Medium Risk Approvals", summary.mediumRiskApprovals],
    ["Low Risk Approvals", summary.lowRiskApprovals]
  ] as const;

  return (
    <div className="grid gap-3 md:grid-cols-5">
      {items.map(([label, value]) => (
        <Panel key={label}>
          <p className="text-sm text-stone-600">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-stone-950">{formatNumber(value, 0)}</p>
        </Panel>
      ))}
    </div>
  );
}