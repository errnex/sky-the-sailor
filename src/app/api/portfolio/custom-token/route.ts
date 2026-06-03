import { NextRequest, NextResponse } from "next/server";
import { apiError, readAddress, readChainId } from "@/app/api/_utils";
import { getCustomTokenHolding } from "@/services/alchemy.service";
import { ApiClientError } from "@/services/api-client";
import { isHexAddress } from "@/utils/format";

export async function GET(request: NextRequest) {
  try {
    const owner = readAddress(request.nextUrl.searchParams, "owner");
    const chainId = readChainId(request.nextUrl.searchParams);
    const contractAddress = request.nextUrl.searchParams.get("contractAddress") || "";
    if (!isHexAddress(contractAddress)) {
      throw new ApiClientError("contractAddress must be a valid token contract.", 400);
    }

    const token = await getCustomTokenHolding({
      owner,
      chainId,
      contractAddress: contractAddress.toLowerCase() as `0x${string}`
    });
    return NextResponse.json({ token });
  } catch (error) {
    return apiError(error);
  }
}
