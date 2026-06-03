"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { ImportAssetForm } from "@/components/portfolio/ImportAssetForm";
import { NftGrid } from "@/components/portfolio/NftGrid";
import { TokenHoldingsTable } from "@/components/portfolio/TokenHoldingsTable";
import { getChainName } from "@/config/chains";
import { usePortfolio } from "@/hooks/usePortfolio";
import { formatCurrency, formatNumber } from "@/utils/format";

export function PortfolioClient() {
  const { data, customAssets, error, isLoading, refresh } = usePortfolio();
  const importedTokenRows = customAssets
    .filter((asset) => asset.kind === "token")
    .map((asset) => ({
      id: `custom:${asset.chainId}:${asset.contractAddress}`,
      name: asset.name || "Imported Token",
      symbol: asset.symbol || "CUSTOM",
      balance: asset.balance || "0",
      usdValue: asset.usdValue ?? null,
      contractAddress: asset.contractAddress,
      chainId: asset.chainId,
      chainName: getChainName(asset.chainId)
    }));
  const tokenRows = [
    ...data.tokens,
    ...importedTokenRows.filter(
      (asset) =>
        !data.tokens.some(
          (token) =>
            token.chainId === asset.chainId &&
            token.contractAddress.toLowerCase() === asset.contractAddress.toLowerCase()
        )
    )
  ];
  const totalValue = tokenRows.reduce((sum, token) => sum + (token.usdValue || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <Panel>
          <p className="text-sm text-stone-600">Token Holdings</p>
          <p className="mt-2 text-2xl font-semibold text-stone-950">{formatNumber(tokenRows.length, 0)}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-stone-600">NFT Holdings</p>
          <p className="mt-2 text-2xl font-semibold text-stone-950">{formatNumber(data.nfts.length, 0)}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-stone-600">Estimated USD Value</p>
          <p className="mt-2 text-2xl font-semibold text-stone-950">{formatCurrency(totalValue)}</p>
        </Panel>
      </div>

      <ImportAssetForm />

      {error && <EmptyState title="Portfolio API returned an error." description={error} />}

      <Panel
        title="Token Holdings"
        description="Realtime multichain balances from Ethereum, Base, BNB, Polygon, Arbitrum, Optimism, and native PROS on Pharos."
        action={
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={isLoading}>
            <RefreshCw className="h-4 w-4" />
            {isLoading ? "Refreshing" : "Refresh"}
          </Button>
        }
      >
        <TokenHoldingsTable tokens={tokenRows} />
      </Panel>

      <Panel title="NFT Holdings" description="Multichain NFT ownership from Alchemy and OpenSea where available.">
        <NftGrid nfts={data.nfts} />
      </Panel>
    </div>
  );
}
