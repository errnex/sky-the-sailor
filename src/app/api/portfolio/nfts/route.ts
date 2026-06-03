import { NextRequest, NextResponse } from "next/server";
import { apiError, readAddress, readChainId } from "@/app/api/_utils";
import { getMultichainNftHoldings, getNftHoldings } from "@/services/alchemy.service";

export async function GET(request: NextRequest) {
  try {
    const address = readAddress(request.nextUrl.searchParams);
    const multichain = request.nextUrl.searchParams.get("multichain") === "true";
    const nfts = multichain
      ? await getMultichainNftHoldings(address)
      : await getNftHoldings(address, readChainId(request.nextUrl.searchParams));
    return NextResponse.json({ nfts });
  } catch (error) {
    return apiError(error);
  }
}