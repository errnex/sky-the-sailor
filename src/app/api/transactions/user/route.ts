import { NextRequest, NextResponse } from "next/server";
import { apiError, readAddress, readChainId } from "@/app/api/_utils";
import {
  calculateWalletActivityMetrics,
  getMultichainWalletTransactions,
  getWalletTransactions
} from "@/services/etherscan.service";

export async function GET(request: NextRequest) {
  try {
    const address = readAddress(request.nextUrl.searchParams);
    const multichain = request.nextUrl.searchParams.get("multichain") === "true";
    const page = Number(request.nextUrl.searchParams.get("page") || "1");
    const offset = Number(request.nextUrl.searchParams.get("offset") || "50");
    const transactions = multichain
      ? await getMultichainWalletTransactions({
          address,
          offsetPerChain: Number.isFinite(offset) ? offset : 300
        })
      : await getWalletTransactions({
          address,
          chainId: readChainId(request.nextUrl.searchParams),
          page: Number.isFinite(page) ? page : 1,
          offset: Number.isFinite(offset) ? offset : 50
        });
    return NextResponse.json({ transactions, metrics: calculateWalletActivityMetrics(transactions, address) });
  } catch (error) {
    return apiError(error);
  }
}
