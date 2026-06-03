"use client";

import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { useApiResource } from "@/hooks/useApiResource";
import { useCustomAssetsStore } from "@/store/custom-assets.store";
import type { NftHolding, TokenHolding } from "@/types";

type PortfolioData = {
  tokens: TokenHolding[];
  nfts: NftHolding[];
};

async function fetchJson<T>(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Portfolio request failed.");
  return payload as T;
}

export function usePortfolio(intervalMs = 60_000) {
  const { address } = useAccount();
  const customAssets = useCustomAssetsStore((state) => state.assets);
  const enabled = Boolean(address);

  const resource = useApiResource<PortfolioData>(
    async () => {
      const query = new URLSearchParams({
        address: address || "",
        multichain: "true"
      });
      const [tokensPayload, nftsPayload] = await Promise.all([
        fetchJson<{ tokens: TokenHolding[] }>(`${apiRoutes.portfolioTokens}?${query}`),
        fetchJson<{ nfts: NftHolding[] }>(`${apiRoutes.portfolioNfts}?${query}`)
      ]);
      return {
        tokens: tokensPayload.tokens,
        nfts: nftsPayload.nfts
      };
    },
    { tokens: [], nfts: [] },
    [address],
    { intervalMs, enabled }
  );

  return {
    ...resource,
    customAssets
  };
}