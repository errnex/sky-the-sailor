import { env } from "@/config/env";
import { requestJson } from "@/services/api-client";
import type { HexAddress, PharosTransaction } from "@/types";
import { isHexAddress } from "@/utils/format";

type UnknownRecord = Record<string, unknown>;

export async function getRealtimePharosTransactions(limit = 25): Promise<PharosTransaction[]> {
  const candidates = [
    `${env.pharosExplorerApiUrl.replace(/\/$/, "")}/api/v2/transactions?limit=${limit}`,
    `${env.pharosExplorerApiUrl.replace(/\/$/, "")}/transactions?limit=${limit}`
  ];

  for (const url of candidates) {
    try {
      const payload = await requestJson<unknown>(url, undefined, "Pharos transaction request failed");
      const rows = normalizeFromUnknown(payload).slice(0, limit);
      if (rows.length > 0) return rows;
    } catch {
      // Fallback ke halaman explorer HTML.
    }
  }

  const response = await fetch(env.pharosTxsUrl, { cache: "no-store" });
  const html = await response.text();

  return parseTransactionsFromHtml(html).slice(0, limit);
}

function normalizeFromUnknown(payload: unknown): PharosTransaction[] {
  const records = collectRecords(payload);
  return records.map(normalizeRecord).filter((item): item is PharosTransaction => Boolean(item));
}

function collectRecords(value: unknown): UnknownRecord[] {
  if (Array.isArray(value)) {
    if (value.some((item) => typeof item === "object" && item && "hash" in item)) {
      return value as UnknownRecord[];
    }

    return value.flatMap(collectRecords);
  }

  if (typeof value !== "object" || value === null) return [];

  const record = value as UnknownRecord;

  return ["items", "transactions", "results", "data"]
    .map((key) => record[key])
    .flatMap(collectRecords);
}

function normalizeRecord(record: UnknownRecord): PharosTransaction | null {
  const hash = asString(record.hash || record.transactionHash || record.tx_hash);
  const fromRecord = record.from as UnknownRecord | undefined;

  const wallet =
    asString(record.walletAddress || record.from_address || record.fromAddress || record.from) ||
    asString(fromRecord?.hash || fromRecord?.address);

  if (!hash || !wallet || !isHexAddress(wallet)) return null;

  const statusText = asString(record.status || record.result || record.txStatus).toLowerCase();

  const status = statusText.includes("fail")
    ? "failed"
    : statusText.includes("pending")
      ? "pending"
      : statusText
        ? "success"
        : "unknown";

  const timestampValue = asString(record.timestamp || record.time || record.created_at || record.inserted_at);
  const timestamp = timestampValue ? new Date(timestampValue).toISOString() : new Date().toISOString();

return {
  hash,
  walletAddress: wallet.toLowerCase() as HexAddress,
  status,
  blockNumber: asString(record.blockNumber || record.block_number || record.block) || "-",
  value: normalizePharosValue(record.value || record.amount || record.native_value || record.total),
  timestamp
};
}

function parseTransactionsFromHtml(html: string): PharosTransaction[] {
  return parseExplorerHtml(html);
}

function parseExplorerHtml(html: string): PharosTransaction[] {
  const rows: PharosTransaction[] = [];
  const seen = new Set<string>();
  const txRegex = /(?:\/tx\/|\/transaction\/)?(0x[a-fA-F0-9]{64})/g;

  for (const match of html.matchAll(txRegex)) {
    const hash = match[1];
    if (seen.has(hash)) continue;

    seen.add(hash);

    const index = match.index || 0;
    const snippet = html.slice(index, index + 3500);

    const blockNumber =
      snippet.match(/\/block\/(\d+)/)?.[1] ||
      snippet.match(/\b(\d{6,})\b/)?.[1] ||
      "-";

    const walletAddress =
      [...snippet.matchAll(/\/address\/(0x[a-fA-F0-9]{40})/g)][0]?.[1]?.toLowerCase() ||
      "0x0000000000000000000000000000000000000000";

    const text = stripHtml(snippet);

    const age = text.match(
      /(\d+)\s*(sec|secs|second|seconds|min|mins|minute|minutes|hour|hours|day|days)\s+ago/i
    )?.[0];

rows.push({
  hash,
  walletAddress: walletAddress as HexAddress,
  status: "success",
  blockNumber,
  value: parsePharosValueFromHtml(snippet),
  timestamp: age ? relativeAgeToIso(age) : new Date().toISOString()
});
  }

  return rows;
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

function relativeAgeToIso(value: string) {
  const match = value.match(
    /(\d+)\s*(sec|secs|second|seconds|min|mins|minute|minutes|hour|hours|day|days)/i
  );

  if (!match) return new Date().toISOString();

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  const multiplier = unit.startsWith("sec")
    ? 1000
    : unit.startsWith("min")
      ? 60_000
      : unit.startsWith("hour")
        ? 3_600_000
        : 86_400_000;

  return new Date(Date.now() - amount * multiplier).toISOString();
}

function asString(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "bigint") return String(value);
  return "";
}
function parsePharosValueFromHtml(html: string) {
  const text = stripHtml(html);
  const match = text.match(/([\d,.]+)\s*PROS/i);
  return match ? `${match[1].replace(/,/g, "")} PROS` : "0 PROS";
}

function normalizePharosValue(value: unknown) {
  const text = asString(value);
  if (!text) return "0 PROS";
  if (text.toUpperCase().includes("PROS")) return text;

  try {
    const raw = BigInt(text);
    const base = 10n ** 18n;
    const integer = raw / base;
    const fraction = raw % base;
    const fractionText = fraction.toString().padStart(18, "0").slice(0, 6).replace(/0+$/, "");

    return `${fractionText ? `${integer}.${fractionText}` : integer.toString()} PROS`;
  } catch {
    return `${text} PROS`;
  }
}