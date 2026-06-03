"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { ApprovalSummaryCards } from "@/components/security-risk/ApprovalSummaryCards";
import { ApprovalTable } from "@/components/security-risk/ApprovalTable";
import { ErrorState } from "@/components/security-risk/ErrorState";
import { LoadingState } from "@/components/security-risk/LoadingState";
import { RiskExplanationCard } from "@/components/security-risk/RiskExplanationCard";
import { WalletRiskSummary } from "@/components/security-risk/WalletRiskSummary";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import type { SecurityRiskResponse } from "@/types/security-risk";

export function SecurityRiskPage() {
  const { address, chainId } = useAccount();
  const [data, setData] = useState<SecurityRiskResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(apiRoutes.securityRisk, {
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
      if (!response.ok) throw new Error(payload.message || "Security risk request failed.");
      setData(payload);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Security risk request failed.");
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
        title="Security & Risk"
        description="Estimated token approval and wallet risk analysis from the connected wallet."
        action={
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={isLoading}>
            <RefreshCw className="h-4 w-4" />
            {isLoading ? "Scanning" : "Refresh"}
          </Button>
        }
      >
        <p className="text-sm text-stone-600">
          Approval analysis is estimated from multichain token transfer and interaction history when direct approval indexing is not available.
        </p>
      </Panel>

      {isLoading && !data && <LoadingState />}
      {error && <ErrorState message={error} />}

      {data && (
        <>
          <ApprovalSummaryCards summary={data.approvalSummary} />
          <WalletRiskSummary walletRisk={data.walletRisk} />
          <RiskExplanationCard explanation={data.riskExplanation} />
          <Panel title="Token Approval Checker" description="Active allowances detected across Ethereum, Base, BSC, Polygon, Arbitrum, and Optimism.">
            <ApprovalTable approvals={data.approvals} />
          </Panel>
        </>
      )}
    </div>
  );
}