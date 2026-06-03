"use client";

import { ImageOff } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { NftHolding } from "@/types";
import { shortenAddress } from "@/utils/format";

export function NftGrid({ nfts }: { nfts: NftHolding[] }) {
  if (nfts.length === 0) {
    return <EmptyState title="No NFT holdings returned for this wallet." />;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {nfts.map((nft) => (
        <article key={nft.id} className="overflow-hidden rounded-md border border-stone-200 bg-stone-50">
          <NftImage nft={nft} />
          <div className="space-y-1 p-3">
            <div className="text-sm font-semibold text-stone-950">{nft.name}</div>
            <div className="text-xs text-stone-600">{nft.collectionName}</div>
            <div className="text-xs text-stone-500">Token ID: {nft.tokenId || "-"}</div>
            {nft.chainName && <div className="text-xs text-stone-500">Network: {nft.chainName}</div>}
            <div className="text-xs text-stone-500">Contract: {shortenAddress(nft.contractAddress)}</div>
          </div>
        </article>
      ))}
    </div>
  );
}

function NftImage({ nft }: { nft: NftHolding }) {
  const sources = useMemo(() => buildImageSources(nft.imageUrl), [nft.imageUrl]);
  const [index, setIndex] = useState(0);
  const src = sources[index];

  return (
    <div className="aspect-square bg-stone-200">
      {src ? (
        <img
          src={src}
          alt={nft.name}
          className="h-full w-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setIndex((current) => current + 1)}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-stone-500">
          <ImageOff className="h-8 w-8" />
        </div>
      )}
    </div>
  );
}

function buildImageSources(imageUrl: string | null) {
  if (!imageUrl) return [];
  const sources = [imageUrl];
  const ipfsPath = readIpfsPath(imageUrl);
  if (ipfsPath) {
    sources.push(
      `https://nftstorage.link/ipfs/${ipfsPath}`,
      `https://cloudflare-ipfs.com/ipfs/${ipfsPath}`,
      `https://gateway.pinata.cloud/ipfs/${ipfsPath}`,
      `https://dweb.link/ipfs/${ipfsPath}`
    );
  }
  return Array.from(new Set(sources));
}

function readIpfsPath(imageUrl: string) {
  const ipfsIndex = imageUrl.indexOf("/ipfs/");
  if (ipfsIndex === -1) return null;
  return imageUrl.slice(ipfsIndex + "/ipfs/".length).replace(/^\/+/, "");
}