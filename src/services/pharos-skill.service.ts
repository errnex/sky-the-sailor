import { pharosAtlanticTestnet, pharosMainnet } from "@/config/chains";

export type PharosSkillContext = {
  enabled: boolean;
  networks: Array<{
    name: string;
    chainId: number;
    rpcUrl: string;
    explorerUrl: string;
    nativeToken: string;
  }>;
  guidance: string[];
};

export function getPharosSkillContext(): PharosSkillContext {
  return {
    enabled: process.env.PHAROS_SKILL_ENGINE !== "false",
    networks: [
      {
        name: "mainnet",
        chainId: pharosMainnet.id,
        rpcUrl: pharosMainnet.rpcUrls.default.http[0],
        explorerUrl: pharosMainnet.blockExplorers.default.url,
        nativeToken: pharosMainnet.nativeCurrency.symbol
      },
      {
        name: "atlantic-testnet",
        chainId: pharosAtlanticTestnet.id,
        rpcUrl: pharosAtlanticTestnet.rpcUrls.default.http[0],
        explorerUrl: pharosAtlanticTestnet.blockExplorers.default.url,
        nativeToken: pharosAtlanticTestnet.nativeCurrency.symbol
      }
    ],
    guidance: [
      "Use Pharos mainnet for production Pharos activity unless the user explicitly asks for Atlantic testnet.",
      "Never request or expose a private key inside the web dashboard.",
      "For write operations, ask the user to use a dedicated backend worker or local operator environment with the Pharos skill engine installed.",
      "The Sailor Agent may explain Pharos activity and prepare read-only command guidance, but browser sessions should not execute private-key operations."
    ]
  };
}
