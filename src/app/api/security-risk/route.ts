import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_utils";
import { getSecurityRiskAnalysis } from "@/services/security-risk.service";
import { ApiClientError } from "@/services/api-client";
import type { SecurityRiskRequest } from "@/types/security-risk";
import { isHexAddress } from "@/utils/format";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SecurityRiskRequest;

    if (!body.walletAddress || !isHexAddress(body.walletAddress)) {
      throw new ApiClientError("walletAddress must be a valid 0x wallet address.", 400);
    }

    const payload = await getSecurityRiskAnalysis({
      walletAddress: body.walletAddress.toLowerCase() as `0x${string}`,
      chainId: body.chainId || 1
    });

    return NextResponse.json(payload);
  } catch (error) {
    return apiError(error);
  }
}