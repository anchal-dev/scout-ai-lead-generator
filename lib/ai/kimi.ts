import "server-only";
import OpenAI from "openai";
import type { ChatCompletionFunctionTool } from "openai/resources/chat/completions";

/**
 * Kimi (Moonshot) via its OpenAI-compatible API. Server-only: the key never reaches the browser.
 *
 * Env:
 *   KIMI_API_KEY          required
 *   KIMI_BASE_URL         default https://api.moonshot.ai/v1
 *   KIMI_MODEL            default kimi-k3.1-pro
 *   KIMI_REASONING_EFFORT low | high | max (K3 only; default low — faster, cheaper crawls)
 *   KIMI_OFFICIAL_TOOLS   comma list of Kimi official tools to expose, default "fetch".
 *                         Add "web-search" for competitor research (billed per call by Kimi).
 */

const DEFAULT_BASE_URL = "https://api.moonshot.ai/v1";
const DEFAULT_MODEL = "kimi-k3.1-pro";

export function kimiConfig() {
  const apiKey = process.env.KIMI_API_KEY || process.env.KIMI_K3_API_KEY;
  if (!apiKey) throw new Error("KIMI_API_KEY is not set");
  const effort = process.env.KIMI_REASONING_EFFORT;
  return {
    apiKey,
    baseURL: (process.env.KIMI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, ""),
    model: process.env.KIMI_MODEL || DEFAULT_MODEL,
    reasoningEffort: (effort === "high" || effort === "max" ? effort : "low") as "low" | "high" | "max",
    officialTools: (process.env.KIMI_OFFICIAL_TOOLS ?? "fetch")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

let client: OpenAI | null = null;

export function kimi() {
  if (!client) {
    const { apiKey, baseURL } = kimiConfig();
    client = new OpenAI({ apiKey, baseURL, timeout: 120_000, maxRetries: 2 });
  }
  return client;
}

/** True for the K3 family, which rejects custom temperature/top_p and uses `reasoning_effort`. */
export function isK3(model: string) {
  return /^kimi-k3/i.test(model);
}

/* ---------- Kimi official tools (Formula API) ---------- */

export type OfficialTools = {
  tools: ChatCompletionFunctionTool[];
  /** function name → formula URI, e.g. "fetch" → "moonshot/fetch:latest" */
  routes: Map<string, string>;
};

async function formulaRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { apiKey, baseURL } = kimiConfig();
  const res = await fetch(`${baseURL}/formulas/${path}`, {
    ...init,
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    signal: init?.signal ?? AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Kimi formula ${path} failed: ${res.status} ${await res.text().catch(() => "")}`);
  return res.json() as Promise<T>;
}

let officialCache: Promise<OfficialTools> | null = null;

/**
 * Loads tool declarations for the configured official tools. Failures are non-fatal:
 * the agent still works with its own fetch_page / list_links tools.
 */
export function loadOfficialTools(reserved: string[] = []): Promise<OfficialTools> {
  if (!officialCache) {
    officialCache = (async () => {
      const tools: ChatCompletionFunctionTool[] = [];
      const routes = new Map<string, string>();
      for (const name of kimiConfig().officialTools) {
        const uri = name.includes("/") ? name : `moonshot/${name}:latest`;
        try {
          const data = await formulaRequest<{ tools?: ChatCompletionFunctionTool[] }>(`${uri}/tools`);
          for (const tool of data.tools ?? []) {
            const fn = tool.function?.name;
            if (!fn || routes.has(fn) || reserved.includes(fn)) continue;
            routes.set(fn, uri);
            tools.push(tool);
          }
        } catch (err) {
          console.warn(`[kimi] official tool "${uri}" unavailable:`, (err as Error).message);
        }
      }
      return { tools, routes };
    })();
    // Don't cache a total failure forever — retry on the next request.
    officialCache.then((r) => {
      if (!r.tools.length) officialCache = null;
    });
  }
  return officialCache;
}

/** Executes an official tool call ("fiber") and returns the text to send back as the tool result. */
export async function callOfficialTool(uri: string, name: string, args: string, signal?: AbortSignal) {
  const fiber = await formulaRequest<{
    status?: string;
    error?: string;
    context?: { output?: string; encrypted_output?: string; error?: string };
  }>(`${uri}/fibers`, {
    method: "POST",
    body: JSON.stringify({ name, arguments: args }),
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30_000)]) : undefined,
  });
  const out = fiber.context?.output ?? fiber.context?.encrypted_output;
  if (out == null) throw new Error(fiber.context?.error || fiber.error || `Tool ${name} returned no output`);
  return out;
}
