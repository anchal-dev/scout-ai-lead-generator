import "server-only";
import type { z } from "zod";
import type {
  ChatCompletionContentPart,
  ChatCompletionCreateParamsNonStreaming,
} from "openai/resources/chat/completions";
import { isK3, kimi, kimiConfig } from "@/lib/ai/kimi";
import { extractJson } from "@/lib/ai/json";

/**
 * Screenshot input for Kimi. If the configured model rejects images (or KIMI_VISION=false), we
 * switch to text mode for the rest of this process: the agents then observe the page through
 * read_page() text instead of screenshots.
 */

let visionDisabled = process.env.KIMI_VISION === "false";

export function visionEnabled() {
  return !visionDisabled;
}

/** True when an API error means "this model doesn't take image input". Disables vision. */
export function handleVisionError(err: unknown) {
  const e = err as { status?: number; message?: string };
  if (e?.status === 400 && /image|vision|multimodal|image_url|content type|unsupported/i.test(e.message ?? "")) {
    console.warn("[kimi] model rejected image input — falling back to page text:", e.message);
    visionDisabled = true;
    return true;
  }
  return false;
}

export function imagePart(image: { image: string; mime: string }): ChatCompletionContentPart {
  return { type: "image_url", image_url: { url: `data:${image.mime};base64,${image.image}` } };
}

/** One JSON answer about a screenshot (+ optional page text). Returns null if the reply is unusable. */
export async function kimiLookJson<S extends z.ZodType>(
  schema: S,
  system: string,
  text: string,
  image: { image: string; mime: string } | null,
  { signal }: { signal?: AbortSignal } = {}
): Promise<z.infer<S> | null> {
  const { model, reasoningEffort } = kimiConfig();
  const withImage = !!image && visionEnabled();
  const params: ChatCompletionCreateParamsNonStreaming = {
    model,
    max_tokens: 2_000,
    messages: [
      { role: "system", content: system },
      { role: "user", content: withImage ? [{ type: "text", text }, imagePart(image!)] : text },
    ],
  };
  if (isK3(model)) params.reasoning_effort = reasoningEffort;
  try {
    const res = await kimi().chat.completions.create(params, { signal });
    const parsed = schema.safeParse(extractJson(res.choices[0]?.message?.content ?? ""));
    return parsed.success ? parsed.data : null;
  } catch (err) {
    if (withImage && handleVisionError(err)) return kimiLookJson(schema, system, text, null, { signal });
    throw err;
  }
}
