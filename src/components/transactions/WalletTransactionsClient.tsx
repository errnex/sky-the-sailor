"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { SelectInput } from "@/components/ui/Form";
import { Panel } from "@/components/ui/Panel";
import { StatusPill } from "@/components/ui/StatusPill";
import { usePharosTransactions, useUserTransactions } from "@/hooks/useTransactions";
import type { PharosTransaction, WalletTransaction } from "@/types";
import { formatDateTime, shortenAddress } from "@/utils/format";

const pharosColumns: ColumnDef<PharosTransaction>[] = [
  {
    accessorKey: "hash",
    header: "Transaction Hash",
    cell: ({ row }) => shortenAddress(row.original.hash, 6)
  },
  {
    accessorKey: "walletAddress",
    header: "Wallet Address",
    cell: ({ row }) => shortenAddress(row.original.walletAddress)
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusPill status={row.original.status} />
  },
  {
    accessorKey: "value",
    header: "Value"
  },
  {
    accessorKey: "blockNumber",
    header: "Block Number"
  },
  {
    accessorKey: "timestamp",
    header: "Timestamp",
    cell: ({ row }) => formatDateTime(row.original.timestamp)
  }
];

const userColumns: ColumnDef<WalletTransaction>[] = [
  {
    accessorKey: "hash",
    header: "Transaction Hash",
    cell: ({ row }) => shortenAddress(row.original.hash, 6)
  },
  {
    accessorKey: "method",
    header: "Method"
  },
  {
    accessorKey: "value",
    header: "Value"
  },
  {
    accessorKey: "gasUsed",
    header: "Gas Used"
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusPill status={row.original.status} />
  },
  {
    accessorKey: "timestamp",
    header: "Timestamp",
    cell: ({ row }) => formatDateTime(row.original.timestamp)
  }
];

export function WalletTransactionsClient() {
  const pharos = usePharosTransactions();
  const userTransactions = useUserTransactions();
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredUserTransactions = useMemo(() => {
    if (statusFilter === "all") return userTransactions.data;
    return userTransactions.data.filter((tx) => tx.status === statusFilter);
  }, [statusFilter, userTransactions.data]);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel
        title="Realtime Network Transactions"
        description="Auto-refreshing feed from the configured Pharos transaction source."
        action={
          <Button variant="secondary" size="sm" onClick={() => void pharos.refresh()} disabled={pharos.isLoading}>
            <RefreshCw className="h-4 w-4" />
            {pharos.isLoading ? "Refreshing" : "Refresh"}
          </Button>
        }
      >
        {pharos.error && <EmptyState title="Pharos feed returned an error." description={pharos.error} />}
        <DataTable
          data={pharos.data}
          columns={pharosColumns}
          searchPlaceholder="Search hash, wallet, value, block, or status"
          emptyTitle="No Pharos transactions returned by the configured endpoint."
        />
      </Panel>

      <Panel
        title="User Transaction History"
        description="Multichain Etherscan transactions from Ethereum, Base, BSC, Polygon, Arbitrum, and Optimism."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void userTransactions.refresh()}
            disabled={userTransactions.isLoading}
          >
            <RefreshCw className="h-4 w-4" />
            {userTransactions.isLoading ? "Refreshing" : "Refresh"}
          </Button>
        }
      >
        <div className="mb-3 max-w-xs">
          <SelectInput label="Filter Status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="unknown">Unknown</option>
          </SelectInput>
        </div>
        {userTransactions.error && (
          <EmptyState title="Etherscan returned an error." description={userTransactions.error} />
        )}
        <DataTable
          data={filteredUserTransactions}
          columns={userColumns}
          searchPlaceholder="Search hash, network, method, value, gas, or status"
          emptyTitle="No transactions returned for this wallet."
        />
      </Panel>
    </div>
  );
}
