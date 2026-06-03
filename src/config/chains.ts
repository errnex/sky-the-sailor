import { defineChain } from "viem";
import { arbitrum, base, bsc, mainnet, optimism, polygon } from "viem/chains";

export const pharosMainnet = defineChain({
  id: 1672,
  name: "Pharos",
  nativeCurrency: {
    decimals: 18,
    name: "Pharos",
    symbol: "PROS"
  },
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_PHAROS_RPC_URL || "https://rpc.pharos.xyz"]
    }
  },
  blockExplorers: {
    default: {
      name: "PharosScan",
      url: "https://www.pharosscan.xyz"
    }
  }
});

export const pharosAtlanticTestnet = defineChain({
  id: 688689,
  name: "Pharos Atlantic Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Pharos",
    symbol: "PHRS"
  },
  rpcUrls: {
    default: {
      http: ["https://atlantic.dplabs-internal.com"]
    }
  },
  blockExplorers: {
    default: {
      name: "PharosScan Atlantic",
      url: "https://atlantic.pharosscan.xyz"
    }
  },
  testnet: true
});

export const supportedChains = [
  mainnet,
  base,
  bsc,
  polygon,
  arbitrum,
  optimism,
  pharosMainnet,
  pharosAtlanticTestnet
] as const;

export const dashboardDataChains = [
  mainnet,
  base,
  bsc,
  polygon,
  arbitrum,
  optimism
] as const;

export const dashboardDataChainIds: number[] = dashboardDataChains.map((chain) => chain.id);

export const defaultChain = mainnet;

export const chainNameById: Record<number, string> = {
  [mainnet.id]: "Ethereum",
  [base.id]: "Base",
  [bsc.id]: "BNB",
  [polygon.id]: "Polygon",
  [arbitrum.id]: "Arbitrum One",
  [optimism.id]: "OP Mainnet",
  [pharosMainnet.id]: "Pharos Pacific Mainnet",
  [pharosAtlanticTestnet.id]: "Pharos Atlantic Testnet"
};

export const alchemyNetworkByChainId: Record<number, string> = {
  [mainnet.id]: process.env.NEXT_PUBLIC_ALCHEMY_NETWORK || "eth-mainnet",
  [base.id]: "base-mainnet",
  [bsc.id]: "bnb-mainnet",
  [polygon.id]: "polygon-mainnet",
  [arbitrum.id]: "arb-mainnet",
  [optimism.id]: "opt-mainnet"
};

export function getChainName(chainId?: number) {
  if (!chainId) return "Unknown Network";
  return chainNameById[Number(chainId)] || supportedChains.find((chain) => chain.id === chainId)?.name || "Unknown Network";
}
