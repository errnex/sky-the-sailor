import { NextRequest, NextResponse } from "next/server";
import { apiError, readAddress, readChainId } from "@/app/api/_utils";
import { getMultichainTokenHoldings, getTokenHoldings } from "@/services/alchemy.service";

export async function GET(request: NextRequest) {
  try {
    const address = readAddress(request.nextUrl.searchParams);
    const multichain = request.nextUrl.searchParams.get("multichain") === "true";
    const tokens = multichain
      ? await getMultichainTokenHoldings(address)
      : await getTokenHoldings(address, readChainId(request.nextUrl.searchParams));
    return NextResponse.json({ tokens });
  } catch (error) {
    return apiError(error);
  }
}