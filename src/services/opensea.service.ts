import { env } from "@/config/env";
import { requestJson } from "@/services/api-client";
import type { HexAddress, NftHolding } from "@/types";

type OpenSeaNft = {
  identifier?: string;
  name?: string;
  image_url?: string | null;
  display_image_url?: string | null;
  collection?: string;
  contract?: string;
};

type OpenSeaNftsResponse = {
  nfts?: OpenSeaNft[];
  next?: string | null;
};

const openseaChainByChainId: Record<number, string> = {
  1: "ethereum",
  10: "optimism",
  56: "bsc",
  137: "matic",
  42161: "arbitrum",
  8453: "base"
};

export async function getOpenSeaNftHoldings(owner: HexAddress, chainId: number): Promise<NftHolding[]> {
  if (!env.openseaApiKey) return [];

  const chain = openseaChainByChainId[chainId];
  if (!chain) return [];

  const rows: NftHolding[] = [];
  let next: string | null | undefined;

  do {
    const url = new URL(`${env.openseaBaseUrl.replace(/\/$/, "")}/chain/${chain}/account/${owner}/nfts`);
    url.searchParams.set("limit", "50");
    if (next) url.searchParams.set("next", next);

    const payload = await requestJson<OpenSeaNftsResponse>(url.toString(), {
      headers: {
        "x-api-key": env.openseaApiKey
      }
    });

    rows.push(
      ...(payload.nfts || [])
        .filter((nft) => nft.contract && nft.identifier)
        .map((nft) => {
          const contractAddress = nft.contract!.toLowerCase() as HexAddress;
          return {
            id: `${chainId}:${contractAddress}:${nft.identifier}`,
            collectionName: nft.collection || "Unknown Collection",
            name: nft.name || `Token ${nft.identifier}`,
            imageUrl: normalizeNftImageUrl(nft.display_image_url || nft.image_url),
            tokenId: nft.identifier || "",
            contractAddress,
            chainId
          };
        })
    );

    next = payload.next;
  } while (next && rows.length < 200);

  return rows;
}

export function normalizeNftImageUrl(value?: string | null) {
  if (!value) return null;
  const cleaned = value.trim();

  if (cleaned.startsWith("ipfs://ipfs/")) {
    return `https://ipfs.io/ipfs/${cleaned.replace("ipfs://ipfs/", "")}`;
  }

  if (cleaned.startsWith("ipfs://")) {
    return `https://ipfs.io/ipfs/${cleaned.replace("ipfs://", "")}`;
  }

  if (cleaned.startsWith("ar://")) {
    return `https://arweave.net/${cleaned.replace("ar://", "")}`;
  }

  return cleaned;
}