"use client";

import { Coins, LogOut, Network, WalletCards } from "lucide-react";
import { useAccount, useBalance, useDisconnect } from "wagmi";
import { Button } from "@/components/ui/Button";
import { getChainName, pharosMainnet } from "@/config/chains";
import { useAuthStore } from "@/store/auth.store";
import { formatNumber, shortenAddress } from "@/utils/format";

export function AppHeader() {
  const { address, chainId } = useAccount();
  const { disconnect } = useDisconnect();
  const clearSession = useAuthStore((state) => state.clearSession);
  const pharosBalance = useBalance({
    address,
    chainId: pharosMainnet.id,
    query: {
      enabled: Boolean(address),
      refetchInterval: 30_000
    }
  });

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-normal text-stone-500">Sailor Web3 Dashboard</p>
          <h1 className="text-lg font-semibold text-stone-950">Realtime Wallet Intelligence</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex h-9 items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-700">
            <Coins className="h-4 w-4" />
            {formatNumber(pharosBalance.data?.formatted || "0", 6)} PROS
          </div>
          <div className="inline-flex h-9 items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-700">
            <WalletCards className="h-4 w-4" />
            {shortenAddress(address)}
          </div>
          <div className="inline-flex h-9 items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-700">
            <Network className="h-4 w-4" />
            {getChainName(chainId)}
          </div>
          <Button
            variant="secondary"
            size="sm"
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
    </header>
  );
}
