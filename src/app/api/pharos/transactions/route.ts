import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_utils";
import { getRealtimePharosTransactions } from "@/services/pharosscan.service";

export async function GET(request: NextRequest) {
  try {
    const limit = Number(request.nextUrl.searchParams.get("limit") || "25");
    const transactions = await getRealtimePharosTransactions(Number.isFinite(limit) ? limit : 25);
    return NextResponse.json({ transactions });
  } catch (error) {
    return apiError(error);
  }
}
