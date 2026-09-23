type ChatMessage = { role: "system" | "user"; content: string };

function textFromResponse(value: unknown): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  const data = value as Record<string, unknown>;
  if (typeof data.result === "string") return data.result;
  if (typeof data.message === "string") return data.message;
  if (typeof data.content === "string") return data.content;
  const message = data.message;
  if (message && typeof message === "object" && typeof (message as Record<string, unknown>).content === "string") {
    return (message as Record<string, string>).content;
  }
  const choices = data.choices;
  if (Array.isArray(choices)) {
    const content = (choices[0] as Record<string, unknown> | undefined)?.message;
    if (content && typeof content === "object" && typeof (content as Record<string, unknown>).content === "string") {
      return (content as Record<string, string>).content;
    }
  }
  return "";
}

export async function callTextModel(messages: ChatMessage[]): Promise<string> {
  const rapidKey = process.env.RAPIDAPI_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (rapidKey) {
    const host = process.env.RAPIDAPI_HOST ?? "chatgpt-42.p.rapidapi.com";
    const path = process.env.RAPIDAPI_CHAT_PATH ?? "/gpt4";
    const response = await fetch(`https://${host}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-key": rapidKey,
        "x-rapidapi-host": host,
      },
      body: JSON.stringify({ messages, web_access: false }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) throw new Error(`AI provider returned HTTP ${response.status}.`);
    const text = textFromResponse(await response.json());
    if (text.trim()) return text.trim();
  }

  if (openAiKey) {
    const response = await fetch(process.env.OPENAI_API_URL ?? "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${openAiKey}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) throw new Error(`AI provider returned HTTP ${response.status}.`);
    const text = textFromResponse(await response.json());
    if (text.trim()) return text.trim();
  }

  throw new Error("AI generation is not configured. Set RAPIDAPI_KEY or OPENAI_API_KEY.");
}

export function parseJson<T>(raw: string): T | null {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = Math.min(...[cleaned.indexOf("{"), cleaned.indexOf("[")].filter((index) => index >= 0));
    if (!Number.isFinite(start)) return null;
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    } catch {
      return null;
    }
  }
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Keep generated content safe when it is later rendered on a public page. */
export function sanitizeArticleHtml(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(["']).*?\1/gi, "")
    .replace(/\s(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, "")
    .replace(/<(?!\/?(?:p|h2|h3|ul|ol|li|strong|em|a|br)\b)[^>]*>/gi, "")
    .trim();
}

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}
