"use client";

import { Download } from "lucide-react";
import { useState, type RefObject } from "react";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/Button";
import type { HexAddress } from "@/types";

export function DownloadCardButton({
  cardRef,
  walletAddress
}: {
  cardRef: RefObject<HTMLElement>;
  walletAddress: HexAddress;
}) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    if (!cardRef.current) return;
    setIsDownloading(true);

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2
      });
      const link = document.createElement("a");
      link.download = `wallet-journey-card-${walletAddress}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Button variant="secondary" size="sm" onClick={() => void handleDownload()} disabled={isDownloading}>
      <Download className="h-4 w-4" />
      {isDownloading ? "Generating" : "Download Card"}
    </Button>
  );
}