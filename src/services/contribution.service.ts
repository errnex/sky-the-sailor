import { env } from "@/config/env";
import { ApiClientError, buildUrl, requireEnv, requestJson } from "@/services/api-client";
import type { DiscordContribution, XContribution } from "@/types";

type XApiResponse = {
  data?: {
    username?: string;
    created_at?: string;
    public_metrics?: {
      followers_count?: number;
      following_count?: number;
      tweet_count?: number;
    };
  };
};

type DiscordApiResponse = {
  data?: DiscordApiResponse;
  profile?: DiscordApiResponse;
  username?: string;
  totalMessages?: number;
  total_messages?: number;
  messages?: number;
  rank?: "Shrimp" | "Squid" | "Whale";
};

export async function getXContribution(username: string): Promise<XContribution> {
  const key = requireEnv(env.xApiKey, "X_API_KEY");
  const url = buildUrl(env.xApiBaseUrl, `/users/by/username/${username}`, {
    "user.fields": "created_at,public_metrics"
  });

  const payload = await requestJson<XApiResponse>(url, {
    headers: {
      Authorization: buildAuthorizationHeader(key, env.xAuthScheme)
    }
  }).catch((error) => {
    if (error instanceof ApiClientError) {
      throw new ApiClientError(
        `X API error: ${error.message}. Pastikan X_API_KEY adalah Bearer Token, bukan API Key/Secret.`,
        error.status,
        error.details
      );
    }
    throw error;
  });

  const metrics = payload.data?.public_metrics;

  return {
    username: payload.data?.username || username,
    accountCreatedDate: payload.data?.created_at || "",
    followers: metrics?.followers_count || 0,
    following: metrics?.following_count || 0,
    totalPosts: metrics?.tweet_count || 0
  };
}

export async function getDiscordContribution(username: string): Promise<DiscordContribution> {
  const key = requireEnv(env.discordApiKey, "DISCORD_API_KEY");
  const url = buildUrl(env.discordApiBaseUrl, env.discordApiPath, { username });

  const payload = await requestJson<DiscordApiResponse>(url, {
    headers: {
      Authorization: buildAuthorizationHeader(key, env.discordAuthScheme)
    }
  });

  const normalized = payload.profile || payload.data || payload;
  const totalMessages = normalized.totalMessages ?? normalized.total_messages ?? normalized.messages ?? 0;

  return {
    username: normalized.username || username,
    totalMessages,
    rank: normalized.rank || rankDiscord(totalMessages)
  };
}

function buildAuthorizationHeader(key: string, scheme: string) {
  if (/^(Bearer|Bot)\s+/i.test(key.trim())) return key.trim();
  return `${scheme} ${key}`;
}

function rankDiscord(totalMessages: number): DiscordContribution["rank"] {
  if (totalMessages > 500) return "Whale";
  if (totalMessages > 100) return "Squid";
  return "Shrimp";
}