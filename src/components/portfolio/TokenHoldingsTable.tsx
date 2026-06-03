"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import type { TokenHolding } from "@/types";
import { formatCurrency } from "@/utils/format";

const columns: ColumnDef<TokenHolding>[] = [
  {
    accessorKey: "name",
    header: "Token Name"
  },
  {
    accessorKey: "symbol",
    header: "Symbol"
  },
  {
    accessorKey: "balance",
    header: "Balance"
  },
  {
    accessorKey: "usdValue",
    header: "USD Value",
    cell: ({ row }) => formatCurrency(row.original.usdValue)
  },
  {
    accessorKey: "chainName",
    header: "Network",
    cell: ({ row }) => row.original.chainName || row.original.chainId
  }
];

export function TokenHoldingsTable({ tokens }: { tokens: TokenHolding[] }) {
  return (
    <DataTable
      data={tokens}
      columns={columns}
      searchPlaceholder="Search token, symbol, or network"
      emptyTitle="No token holdings returned for this wallet."
    />
  );
}
