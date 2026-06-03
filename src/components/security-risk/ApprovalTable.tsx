"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { SelectInput } from "@/components/ui/Form";
import { RiskBadge } from "@/components/security-risk/RiskBadge";
import type { RiskLevel, TokenApproval } from "@/types/security-risk";
import { shortenAddress } from "@/utils/format";

type ApprovalFilter = "All" | "Unlimited Approval" | "High" | "Medium" | "Low";

const columns: ColumnDef<TokenApproval>[] = [
  {
    accessorKey: "chainName",
    header: "Network"
  },
  {
    accessorKey: "tokenName",
    header: "Token Name"
  },
  {
    accessorKey: "tokenSymbol",
    header: "Symbol"
  },
  {
    accessorKey: "tokenContractAddress",
    header: "Token Contract",
    cell: ({ row }) => shortenAddress(row.original.tokenContractAddress)
  },
  {
    accessorKey: "spenderContractAddress",
    header: "Spender Contract",
    cell: ({ row }) => shortenAddress(row.original.spenderContractAddress)
  },
  {
    accessorKey: "allowanceAmount",
    header: "Allowance Amount"
  },
  {
    accessorKey: "approvalType",
    header: "Approval Type"
  },
  {
    accessorKey: "riskLevel",
    header: "Risk Level",
    cell: ({ row }) => <RiskBadge level={row.original.riskLevel} />
  },
  {
    accessorKey: "revokeRecommendation",
    header: "Revoke Recommendation"
  }
];

export function ApprovalTable({ approvals }: { approvals: TokenApproval[] }) {
  const [filter, setFilter] = useState<ApprovalFilter>("All");
  const rows = useMemo(() => {
    if (filter === "All") return approvals;
    if (filter === "Unlimited Approval") {
      return approvals.filter((approval) => approval.approvalType === "Unlimited Approval");
    }
    return approvals.filter((approval) => approval.riskLevel === (filter as RiskLevel));
  }, [approvals, filter]);

  return (
    <div className="space-y-3">
      <div className="max-w-xs">
        <SelectInput label="Filter" value={filter} onChange={(event) => setFilter(event.target.value as ApprovalFilter)}>
          <option value="All">All</option>
          <option value="Unlimited Approval">Unlimited Approval</option>
          <option value="High">High Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="Low">Low Risk</option>
        </SelectInput>
      </div>
      <DataTable
        data={rows}
        columns={columns}
        searchPlaceholder="Search token, spender, approval, or recommendation"
        emptyTitle="No active token approval found from available data."
      />
    </div>
  );
}