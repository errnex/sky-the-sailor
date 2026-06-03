import { env } from "@/config/env";
import { requestJson, requireEnv } from "@/services/api-client";
import { getPharosSkillContext } from "@/services/pharos-skill.service";
import type { ChatMessage, DashboardContext } from "@/types";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

export async function askGemini(params: {
  message: string;
  history: ChatMessage[];
  context: DashboardContext;
}) {
  const key = requireEnv(env.geminiApiKey, "GEMINI_API_KEY");
  const model = env.geminiModel;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const pharos = getPharosSkillContext();

  const systemInstruction = [
    "You are Sailor Agent, a Web3 analyst inside a production wallet dashboard.",
    "Use only the provided wallet context and explain uncertainty when API data is unavailable.",
    "Never invent balances, transactions, contribution stats, or user identity.",
    "Do not request private keys or seed phrases.",
    `Pharos skill context: ${JSON.stringify(pharos)}`
  ].join("\n");

  const contextText = JSON.stringify(params.context, null, 2);
  const historyText = params.history
    .slice(-12)
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  const payload = await requestJson<GeminiResponse>(
    url,
    {
      method: "POST",
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }]
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: [
                  "Wallet context:",
                  contextText,
                  "",
                  "Recent chat:",
                  historyText || "No previous messages.",
                  "",
                  "User question:",
                  params.message
                ].join("\n")
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 0.8,
          maxOutputTokens: 1200
        }
      })
    },
    "Gemini request failed"
  );

  return (
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim() || "Sailor Agent did not return a response."
  );
}