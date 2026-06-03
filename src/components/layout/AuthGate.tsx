"use client";

import { KeyRound, LogOut, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { createWalletMessage, createWalletSession, isSessionValid, useAuthStore } from "@/store/auth.store";
import type { HexAddress } from "@/types";
import { shortenAddress } from "@/utils/format";

const walletRank: Record<string, number> = {
  "Rabby Wallet": 0,
  MetaMask: 1,
  "OKX Wallet": 2,
  "Trust Wallet": 3,
  Phantom: 4
};

function getWalletDisplayName(name: string) {
  const normalized = name.toLowerCase().replace(/\s+/g, "");
  if (normalized.includes("rabby")) return "Rabby Wallet";
  if (normalized.includes("metamask")) return "MetaMask";
  if (normalized.includes("okx")) return "OKX Wallet";
  if (normalized.includes("trust")) return "Trust Wallet";
  if (normalized.includes("phantom")) return "Phantom";
  return "";
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState("");
  const { address, chainId, isConnected } = useAccount();
  const { connectors, connect, isPending: isConnectPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync, isPending: isSignPending } = useSignMessage();
  const session = useAuthStore((state) => state.session);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => setMounted(true), []);

  const walletOptions = useMemo(() => {
    const options = connectors
      .map((connector) => {
        const displayName = getWalletDisplayName(connector.name);
        if (!displayName) return null;
        return { connector, displayName, rank: walletRank[displayName] };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => a.rank - b.rank);

    const unique = new Map<string, (typeof options)[number]>();
    options.forEach((option) => {
      if (!unique.has(option.displayName)) unique.set(option.displayName, option);
    });

    return Array.from(unique.values());
  }, [connectors]);

  const hasValidSession = useMemo(() => isSessionValid(session, address, chainId), [session, address, chainId]);

  useEffect(() => {
    if (!mounted || !session) return;
    if (!isSessionValid(session, address, chainId)) clearSession();
  }, [address, chainId, clearSession, mounted, session]);

  async function handleSign() {
    if (!address || !chainId) return;
    setError("");

    try {
      const message = createWalletMessage(address);
      const signature = await signMessageAsync({ message });
      setSession({ ...createWalletSession({ address: address as HexAddress, chainId, message, signature }) });
    } catch (signError) {
      setError(signError instanceof Error ? signError.message : "Signature request failed.");
    }
  }

  if (!mounted) return <div className="min-h-screen bg-stone-100" />;
  if (isConnected && hasValidSession) return <>{children}</>;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <Panel className="w-full max-w-lg" title="Connect Wallet" description="Connect and sign a message to open the dashboard.">
        <div className="space-y-4">
          {!isConnected && (
            <div className="grid gap-2">
              {walletOptions.map(({ connector, displayName }) => (
                <Button
                  key={displayName}
                  variant="secondary"
                  className="justify-start"
                  disabled={isConnectPending}
                  onClick={() => {
                    setError("");
                    connect({ connector }, { onError: (connectError) => setError(connectError.message) });
                  }}
                >
                  <Wallet className="h-4 w-4" />
                  {displayName}
                </Button>
              ))}
            </div>
          )}

          {isConnected && (
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
              <div className="text-sm font-medium text-stone-900">{shortenAddress(address)}</div>
              <div className="mt-1 text-xs text-stone-600">Signature is required before dashboard data is loaded.</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={handleSign} disabled={isSignPending}>
                  <KeyRound className="h-4 w-4" />
                  {isSignPending ? "Waiting Signature" : "Sign Message"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    clearSession();
                    disconnect();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            </div>
          )}

          {error && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
      </Panel>
    </main>
  );
}