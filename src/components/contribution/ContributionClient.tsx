"use client";

import { Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { apiRoutes } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Form";
import { Panel } from "@/components/ui/Panel";
import type { DiscordContribution, XContribution } from "@/types";
import { formatDateTime, formatNumber } from "@/utils/format";
import { sanitizeUsername } from "@/utils/validators";

export function ContributionClient() {
  const [xUsername, setXUsername] = useState("");
  const [discordUsername, setDiscordUsername] = useState("");
  const [xProfile, setXProfile] = useState<XContribution | null>(null);
  const [discordProfile, setDiscordProfile] = useState<DiscordContribution | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setXProfile(null);
    setDiscordProfile(null);

    const cleanX = sanitizeUsername(xUsername);
    const cleanDiscord = sanitizeUsername(discordUsername);
    if (!cleanX && !cleanDiscord) {
      setError("Fill X username, Discord username, or both.");
      return;
    }

    setIsLoading(true);
    try {
      const [xResult, discordResult] = await Promise.all([
        cleanX ? fetchContribution<{ profile: XContribution }>(`${apiRoutes.contributionX}?username=${cleanX}`) : null,
        cleanDiscord
          ? fetchContribution<{ profile: DiscordContribution }>(
              `${apiRoutes.contributionDiscord}?username=${cleanDiscord}`
            )
          : null
      ]);
      setXProfile(xResult?.profile || null);
      setDiscordProfile(discordResult?.profile || null);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Contribution request failed.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Panel title="Contribution Lookup" description="Fetch profile data from your configured X and Discord APIs.">
        <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto]" onSubmit={handleSubmit}>
          <TextInput
            label="X Username"
            value={xUsername}
            onChange={(event) => setXUsername(event.target.value)}
            placeholder="@username"
          />
          <TextInput
            label="Discord Username"
            value={discordUsername}
            onChange={(event) => setDiscordUsername(event.target.value)}
            placeholder="username"
          />
          <div className="flex items-end">
            <Button type="submit" disabled={isLoading} className="w-full">
              <Search className="h-4 w-4" />
              {isLoading ? "Loading" : "Search"}
            </Button>
          </div>
        </form>
      </Panel>

      {error && <EmptyState title="Contribution API returned an error." description={error} />}

      {!xProfile && !discordProfile && !error && (
        <EmptyState title="No contribution profile loaded." description="Enter one or both usernames to fetch realtime contribution data." />
      )}

      {(xProfile || discordProfile) && (
        <Panel title={xProfile && discordProfile ? "Combined Profile" : "Contribution Profile"}>
          <div className="grid gap-4 lg:grid-cols-2">
            {xProfile && (
              <ProfileBlock title="X Profile">
                <Metric label="Username" value={`@${xProfile.username}`} />
                <Metric label="Account Created Date" value={formatDateTime(xProfile.accountCreatedDate)} />
                <Metric label="Followers" value={formatNumber(xProfile.followers, 0)} />
                <Metric label="Following" value={formatNumber(xProfile.following, 0)} />
                <Metric label="Total Posts" value={formatNumber(xProfile.totalPosts, 0)} />
              </ProfileBlock>
            )}

            {discordProfile && (
              <ProfileBlock title="Discord Profile">
                <Metric label="Username" value={discordProfile.username} />
                <Metric label="Total Messages" value={formatNumber(discordProfile.totalMessages, 0)} />
                <Metric label="Rank" value={discordProfile.rank} />
              </ProfileBlock>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

async function fetchContribution<T>(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Contribution request failed.");
  return payload as T;
}

function ProfileBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-stone-200 bg-stone-50 p-4">
      <h2 className="text-sm font-semibold text-stone-950">{title}</h2>
      <dl className="mt-3 divide-y divide-stone-200">{children}</dl>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <dt className="text-stone-600">{label}</dt>
      <dd className="text-right font-medium text-stone-950">{value}</dd>
    </div>
  );
}
