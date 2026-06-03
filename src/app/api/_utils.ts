import { NextResponse } from "next/server";
import { ApiClientError } from "@/services/api-client";
import type { HexAddress } from "@/types";
import { isHexAddress } from "@/utils/format";

export function apiError(error: unknown) {
  if (error instanceof ApiClientError) {
    return NextResponse.json(error.toJSON(), { status: error.status });
  }

  const message = error instanceof Error ? error.message : "Unexpected server error.";
  return NextResponse.json({ message }, { status: 500 });
}

export function readAddress(searchParams: URLSearchParams, key = "address"): HexAddress {
  const value = searchParams.get(key) || "";
  if (!isHexAddress(value)) {
    throw new ApiClientError(`Query parameter "${key}" must be a valid wallet address.`, 400);
  }
  return value.toLowerCase() as HexAddress;
}

export function readChainId(searchParams: URLSearchParams) {
  const chainId = Number(searchParams.get("chainId") || "1");
  if (!Number.isFinite(chainId)) {
    throw new ApiClientError('Query parameter "chainId" must be numeric.', 400);
  }
  return chainId;
}
