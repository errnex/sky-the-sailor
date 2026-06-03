import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_utils";
import { ApiClientError } from "@/services/api-client";
import { getWalletJourneyCardData } from "@/services/wallet-journey-card.service";
import type { WalletJourneyRequest } from "@/types/wallet-journey";
import { isHexAddress } from "@/utils/format";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as WalletJourneyRequest;

    if (!body.walletAddress || !isHexAddress(body.walletAddress)) {
      throw new ApiClientError("walletAddress must be a valid 0x wallet address.", 400);
    }

    const payload = await getWalletJourneyCardData({
      walletAddress: body.walletAddress.toLowerCase() as `0x${string}`,
      chainId: body.chainId || 1
    });

    return NextResponse.json(payload);
  } catch (error) {
    return apiError(error);
  }
}