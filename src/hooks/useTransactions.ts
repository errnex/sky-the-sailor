"use client";

import { useMemo } from "react";
import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { useApiResource } from "@/hooks/useApiResource";
import { calculateWalletScore } from "@/services/score.service";
import type { PharosTransaction, WalletActivityMetrics, WalletTransaction } from "@/types";

async function fetchJson<T>(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Transaction request failed.");
  return payload as T;
}

type UserTransactionsPayload = {
  transactions: WalletTransaction[];
  metrics: WalletActivityMetrics;
};

export function useUserTransactions(intervalMs = 60_000) {
  const { address } = useAccount();
  const enabled = Boolean(address);
  return useApiResource<WalletTransaction[]>(
    async () => {
      const query = new URLSearchParams({
        address: address || "",
        multichain: "true",
        page: "1",
        offset: "1000"
      });
      const payload = await fetchJson<UserTransactionsPayload>(
        `${apiRoutes.userTransactions}?${query}`
      );
      return payload.transactions;
    },
    [],
    [address],
    { intervalMs, enabled }
  );
}

export function usePharosTransactions(intervalMs = 20_000) {
  return useApiResource<PharosTransaction[]>(
    async () => {
      const payload = await fetchJson<{ transactions: PharosTransaction[] }>(
        `${apiRoutes.pharosTransactions}?limit=25`
      );
      return payload.transactions;
    },
    [],
    [],
    { intervalMs }
  );
}

export function useWalletScore(intervalMs = 60_000) {
  const { address } = useAccount();
  const enabled = Boolean(address);
  const resource = useApiResource<UserTransactionsPayload>(
    async () => {
      const query = new URLSearchParams({
        address: address || "",
        multichain: "true",
        page: "1",
        offset: "1000"
      });
      return fetchJson<UserTransactionsPayload>(`${apiRoutes.userTransactions}?${query}`);
    },
    {
      transactions: [],
      metrics: {
        totalTransactions: 0,
        successTransactions: 0,
        failedTransactions: 0,
        walletAgeDays: 0,
        activeDays: 0,
        transactionFrequency: 0,
        totalGasUsed: "0",
        totalGasFeeNative: 0,
        recentActivity: 0,
        uniqueContractsInteracted: 0,
        favoriteChainId: 1,
        favoriteChainName: "Ethereum"
      }
    },
    [address],
    { intervalMs, enabled }
  );
  const score = useMemo(() => calculateWalletScore(resource.data.metrics), [resource.data.metrics]);
  return {
    ...resource,
    data: resource.data.transactions,
    metrics: resource.data.metrics,
    score
  };
}
