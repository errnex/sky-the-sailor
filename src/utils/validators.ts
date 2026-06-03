import { isHexAddress } from "@/utils/format";

export function requiredAddress(value: string) {
  if (!value.trim()) return "Contract address is required.";
  if (!isHexAddress(value.trim())) return "Use a valid 0x contract address.";
  return "";
}

export function requiredChain(value: string) {
  if (!value.trim()) return "Chain is required.";
  if (!Number.isFinite(Number(value))) return "Chain must be a numeric chain ID.";
  return "";
}

export function sanitizeUsername(value: string) {
  return value.trim().replace(/^@/, "");
}
