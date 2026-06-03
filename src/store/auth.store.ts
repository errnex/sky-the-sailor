import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { HexAddress } from "@/types";

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export type WalletSession = {
  address: HexAddress;
  chainId: number;
  signature: string;
  message: string;
  signedAt: string;
  expiresAt: string;
};

type AuthState = {
  session: WalletSession | null;
  setSession: (session: WalletSession) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null })
    }),
    {
      name: "sailor-wallet-session",
      storage: createJSONStorage(() => localStorage)
    }
  )
);

export function createWalletMessage(address: string) {
  const issuedAt = new Date().toISOString();
  const nonce = crypto.randomUUID();
  return [
    "Sign this message to access Sailor Web3 Dashboard.",
    "",
    `Wallet: ${address}`,
    `Domain: ${window.location.host}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`
  ].join("\n");
}

export function createWalletSession(params: {
  address: HexAddress;
  chainId: number;
  signature: string;
  message: string;
}): WalletSession {
  const now = Date.now();
  return {
    ...params,
    signedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString()
  };
}

export function isSessionValid(session: WalletSession | null, address?: string, chainId?: number) {
  if (!session) return false;
  if (address && session.address.toLowerCase() !== address.toLowerCase()) return false;
  if (chainId && session.chainId !== chainId) return false;
  return new Date(session.expiresAt).getTime() > Date.now();
}
