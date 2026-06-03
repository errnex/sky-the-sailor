"use client";

import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { defaultChain, supportedChains } from "@/config/chains";

const connectorList = [
  injected({ target: "rabby" }),
  injected({ target: "metaMask" }),
  injected({ target: "okxWallet" }),
  injected({ target: "trustWallet" }),
  injected({ target: "phantom" })
];

export const wagmiConfig = createConfig({
  chains: supportedChains,
  connectors: connectorList,
  transports: Object.fromEntries(supportedChains.map((chain) => [chain.id, http()])) as Record<
    number,
    ReturnType<typeof http>
  >,
  ssr: true
});

export const defaultWalletChain = defaultChain;