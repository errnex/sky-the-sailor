"use client";

import { SendHorizontal } from "lucide-react";
import { FormEvent, useMemo, useRef, useState } from "react";
import { useAccount } from "wagmi";
import { apiRoutes } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useUserTransactions, useWalletScore } from "@/hooks/useTransactions";
import type { ChatMessage, DashboardContext } from "@/types";
import { formatNumber, shortenAddress } from "@/utils/format";

export function SailorAgentClient() {
  const { address } = useAccount();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const portfolio = usePortfolio(90_000);
  const transactions = useUserTransactions(90_000);
  const walletScore = useWalletScore(90_000);

  const context = useMemo<DashboardContext>(
    () => ({
      walletAddress: address as `0x${string}`,
      portfolio: portfolio.data,
      walletScore: walletScore.score,
      transactionHistory: transactions.data
    }),
    [address, portfolio.data, transactions.data, walletScore.score]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || !address) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString()
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(apiRoutes.agent, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: nextHistory,
          context
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Sailor Agent request failed.");

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: payload.answer,
          createdAt: new Date().toISOString()
        }
      ]);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Agent request failed.";
      setError(message);
    } finally {
      setIsLoading(false);
      formRef.current?.querySelector("textarea")?.focus();
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Panel title="Sailor Agent" description="AI chat with live wallet context from the active session.">
        <div className="flex min-h-[520px] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto rounded-md border border-stone-200 bg-stone-50 p-3">
            {messages.length === 0 ? (
              <EmptyState
                title="No chat history yet."
                description="Ask about wallet activity, token holdings, transactions, or Pharos context."
              />
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={message.role === "user" ? "ml-auto max-w-[85%]" : "mr-auto max-w-[85%]"}
                >
                  <div
                    className={
                      message.role === "user"
                        ? "rounded-md bg-stone-900 p-3 text-sm text-white"
                        : "rounded-md border border-stone-200 bg-white p-3 text-sm text-stone-800"
                    }
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="rounded-md border border-stone-200 bg-white p-3 text-sm text-stone-600">
                Sailor Agent is reading the wallet context...
              </div>
            )}
          </div>

          {error && <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <form ref={formRef} className="mt-3 flex gap-2" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={3}
              className="min-h-20 flex-1 resize-none rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
              placeholder="Ask Sailor Agent about this wallet"
            />
            <Button type="submit" disabled={isLoading || !input.trim()} className="self-end">
              <SendHorizontal className="h-4 w-4" />
              Send
            </Button>
          </form>
        </div>
      </Panel>

      <Panel title="Live Context">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">Wallet</dt>
            <dd className="font-medium text-stone-950">{shortenAddress(address)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">Tokens</dt>
            <dd className="font-medium text-stone-950">{formatNumber(portfolio.data.tokens.length, 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">NFTs</dt>
            <dd className="font-medium text-stone-950">{formatNumber(portfolio.data.nfts.length, 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">Transactions</dt>
            <dd className="font-medium text-stone-950">{formatNumber(transactions.data.length, 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">Score</dt>
            <dd className="font-medium text-stone-950">{formatNumber(walletScore.score.totalScore, 0)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600">Rank</dt>
            <dd className="font-medium text-stone-950">{walletScore.score.rank}</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}
