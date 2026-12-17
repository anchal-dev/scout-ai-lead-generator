import "server-only";
import type { z } from "zod";
import type {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";
import { isK3, kimi, kimiConfig } from "@/lib/ai/kimi";

/** Pulls the JSON object out of a model reply (tolerates code fences / stray prose). */
export function extractJson(content: string): unknown {
  const cleaned = content.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON object found in the reply");
  return JSON.parse(cleaned.slice(start, end + 1));
}

function issues(err: z.ZodError) {
  return err.issues
    .slice(0, 5)
    .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("; ");
}

/**
 * One Kimi call that must return JSON matching `schema`. Invalid JSON is retried once with the
 * validation error; a second failure returns null (the caller skips that item).
 * API errors (auth, rate limit, abort) are thrown.
 */
export async function kimiJson<S extends z.ZodType>(
  schema: S,
  system: string,
  user: string,
  { signal, maxTokens = 8_000 }: { signal?: AbortSignal; maxTokens?: number } = {}
): Promise<z.infer<S> | null> {
  const { model, reasoningEffort } = kimiConfig();
  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];

  for (let attempt = 0; attempt < 2; attempt++) {
    const params: ChatCompletionCreateParamsNonStreaming = { model, messages, max_tokens: maxTokens };
    if (isK3(model)) params.reasoning_effort = reasoningEffort;
    const res = await kimi().chat.completions.create(params, { signal });
    const message = res.choices[0]?.message;
    const content = message?.content ?? "";

    let error: string;
    try {
      const parsed = schema.safeParse(extractJson(content));
      if (parsed.success) return parsed.data;
      error = issues(parsed.error);
    } catch (err) {
      error = (err as Error).message;
    }

    if (attempt === 0) {
      console.warn("[kimiJson] invalid JSON, retrying once:", error);
      // Keep the whole assistant message (incl. reasoning_content) — K3 requires it on follow-up turns.
      if (message) messages.push(message as ChatCompletionMessageParam);
      messages.push({
        role: "user",
        content: `Your reply was not valid JSON for the required shape (${error}). Reply again with ONLY the corrected JSON object.`,
      });
    } else {
      console.warn("[kimiJson] invalid JSON twice, skipping:", error);
    }
  }
  return null;
}
