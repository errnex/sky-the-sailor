import type { HexAddress } from "@/types";

export function shortenAddress(address?: string | null, size = 4) {
  if (!address) return "Not connected";
  return `${address.slice(0, size + 2)}...${address.slice(-size)}`;
}

export function isHexAddress(value: string): value is HexAddress {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

export function formatNumber(value: number | string | null | undefined, maximumFractionDigits = 4) {
  if (value === null || value === undefined || value === "") return "-";
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) return "-";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(numeric);
}

export function formatCurrency(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}

export function formatDateTime(value: string | number | null | undefined) {
  if (!value) return "-";
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export function fromWei(value: string | number | bigint, decimals = 18) {
  const raw = BigInt(value || 0);
  const base = 10n ** BigInt(decimals);
  const integer = raw / base;
  const fraction = raw % base;
  const fractionText = fraction.toString().padStart(decimals, "0").slice(0, 6).replace(/0+$/, "");
  return fractionText ? `${integer}.${fractionText}` : integer.toString();
}

export function toPercent(value: number) {
  return `${Math.max(0, Math.min(100, Math.round(value)))}%`;
}
