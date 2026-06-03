import type { ApiErrorShape } from "@/types";

export class ApiClientError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }

  toJSON(): ApiErrorShape {
    return {
      message: this.message,
      status: this.status,
      details: this.details
    };
  }
}

export async function requestJson<T>(url: string, init?: RequestInit, message = "Request failed") {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers
    },
    cache: "no-store"
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => "");

  if (!response.ok) {
    const payloadMessage =
      typeof payload === "object" && payload !== null
        ? ((payload as { error?: { message?: string }; message?: string }).error?.message ||
            (payload as { message?: string }).message)
        : typeof payload === "string"
          ? payload
          : "";

    throw new ApiClientError(payloadMessage || message, response.status, payload);
  }

  return payload as T;
}

export function requireEnv(value: string, name: string) {
  if (!value) {
    throw new ApiClientError(`${name} is not configured. Add it to .env.local.`, 400);
  }

  return value;
}

export function buildUrl(base: string, path: string, query?: Record<string, string | number | undefined>) {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const url = new URL(path.replace(/^\//, ""), normalizedBase);

  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });

  return url.toString();
}