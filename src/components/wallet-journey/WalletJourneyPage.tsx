"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { DownloadCardButton } from "@/components/wallet-journey/DownloadCardButton";
import { EmptyState } from "@/components/wallet-journey/EmptyState";
import { ErrorState } from "@/components/wallet-journey/ErrorState";
import { LoadingState } from "@/components/wallet-journey/LoadingState";
import { RankThemePreview } from "@/components/wallet-journey/RankThemePreview";
import { ShareToXButton } from "@/components/wallet-journey/ShareToXButton";
import { WalletJourneyCard } from "@/components/wallet-journey/WalletJourneyCard";
import { WalletJourneyStats } from "@/components/wallet-journey/WalletJourneyStats";
import type { WalletJourneyCardData } from "@/types/wallet-journey";

export function WalletJourneyPage() {
  const { address, chainId } = useAccount();
  const cardRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<WalletJourneyCardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(apiRoutes.walletJourneyCard, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          walletAddress: address,
          chainId: chainId || 1
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Wallet Journey request failed.");
      setData(payload);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Wallet Journey request failed.");
    } finally {
      setIsLoading(false);
    }
  }, [address, chainId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!address) {
    return <EmptyState title="Wallet is not connected." description="Connect and sign your wallet first." />;
  }

  return (
    <div className="space-y-4">
      <Panel
        title="Wallet Journey"
        description="Create a shareable Web3 profile card from your real wallet activity."
        action={
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={isLoading}>
            <RefreshCw className="h-4 w-4" />
            {isLoading ? "Generating" : "Refresh"}
          </Button>
        }
      >
        <p className="text-sm text-stone-600">
          Download your card, then attach it to your X post. X intent opens with the generated caption.
        </p>
      </Panel>

      {isLoading && !data && <LoadingState />}
      {error && <ErrorState message={error} />}

      {data && (
        <>
          <WalletJourneyStats data={data} />

          <Panel
            title="Journey Card"
            description="Rank theme is selected automatically from the calculated activity score."
            action={
              <div className="flex flex-wrap gap-2">
                <DownloadCardButton cardRef={cardRef} walletAddress={data.walletAddress} />
                <ShareToXButton data={data} />
              </div>
            }
          >
            <div className="flex justify-center">
              <WalletJourneyCard ref={cardRef} data={data} />
            </div>
          </Panel>

          <Panel title="Rank Theme Preview" description="The generated card style changes with Shrimp, Squid, or Whale rank.">
            <RankThemePreview activeRank={data.rank} />
          </Panel>
        </>
      )}
    </div>
  );
}