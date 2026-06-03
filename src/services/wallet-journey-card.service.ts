import { dashboardDataChainIds, getChainName } from "@/config/chains";
import { ApiClientError } from "@/services/api-client";
import { getMultichainNftHoldings } from "@/services/alchemy.service";
import { getMultichainWalletActivityMetrics } from "@/services/etherscan.service";
import type { HexAddress } from "@/types";
import type { WalletJourneyCardData } from "@/types/wallet-journey";
import {
  calculateWalletJourneyScore,
  calculateWalletRank,
  detectEcosystemFavorite,
  formatGasFee,
  formatWalletAge
} from "@/utils/wallet-journey-score";

export async function getWalletJourneyCardData(params: {
  walletAddress: HexAddress;
  chainId?: number;
  chainIds?: number[];
}): Promise<WalletJourneyCardData> {
  const walletAddress = params.walletAddress.toLowerCase() as HexAddress;
  const chainIds = params.chainIds?.length ? params.chainIds : dashboardDataChainIds;
  const [activity, nftCollected] = await Promise.all([
    getMultichainWalletActivityMetrics({
      address: walletAddress,
      chainIds
    }),
    getMultichainNftHoldings(walletAddress, chainIds).then((rows) => rows.length)
  ]);
  const metrics = activity.metrics;

  if (metrics.totalTransactions === 0) {
    throw new ApiClientError("Wallet does not have transactions on supported networks.", 404);
  }

  const ecosystemFavorite = detectEcosystemFavorite({
    chainId: metrics.favoriteChainId,
    chainName: getChainName(metrics.favoriteChainId),
    contractUsage: new Map(),
    pharosActivityCount: 0
  });
  const score = calculateWalletJourneyScore({
    totalTransactions: metrics.totalTransactions,
    walletAgeDays: metrics.walletAgeDays,
    nftCollected,
    contractsUsed: metrics.uniqueContractsInteracted,
    gasFeeUsedEth: metrics.totalGasFeeNative
  });
  const rank = calculateWalletRank(score);

  return {
    walletAddress,
    walletAge: formatWalletAge(metrics.walletAgeDays),
    walletAgeDays: metrics.walletAgeDays,
    totalTransactions: metrics.totalTransactions,
    nftCollected,
    contractsUsed: metrics.uniqueContractsInteracted,
    rank,
    score,
    gasFeeUsed: formatGasFee(metrics.totalGasFeeNative, "native gas"),
    gasFeeUsedEth: metrics.totalGasFeeNative,
    totalGasUsed: metrics.totalGasUsed,
    activeDays: metrics.activeDays,
    ecosystemFavorite,
    generatedAt: new Date().toISOString(),
    chainId: metrics.favoriteChainId,
    chainName: "Multichain"
  };
}
