import { NextResponse } from "next/server";
import { isHttpUrl } from "@/features/wealth-sync/lib/bridge-content";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

async function pageContext(url: string): Promise<string> {
  try {
    const scraperKey = process.env.SCRAPERAPI_KEY ?? process.env.SCRAPER_API_KEY;
    const target = scraperKey
      ? (() => {
          const value = new URL("https://api.scraperapi.com/");
          value.searchParams.set("api_key", scraperKey);
          value.searchParams.set("url", url);
          return value;
        })()
      : url;
    const response = await fetch(target, {
      headers: scraperKey ? undefined : { "User-Agent": "Mozilla/5.0 (compatible; OutreachHelper/1.0)" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return "";
    return (await response.text())
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1_500);
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("traffic-hub");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      targetUrl?: unknown;
      bridgeUrl?: unknown;
      niche?: unknown;
    };
    if (!isHttpUrl(body.targetUrl) || !isHttpUrl(body.bridgeUrl)) {
      return NextResponse.json({ error: "Target and bridge URLs are required." }, { status: 400 });
    }
    const niche = typeof body.niche === "string" ? body.niche.trim().slice(0, 100) : "this topic";
    const context = await pageContext(body.targetUrl);
    const rapidKey = process.env.RAPIDAPI_KEY;
    if (!rapidKey) {
      return NextResponse.json({
        success: true,
        comment: `One practical angle for ${niche} is to compare the advice with a small, measurable next step. I found this resource helpful for exploring that approach: ${body.bridgeUrl}`,
      });
    }

    const host =
      process.env.RAPIDAPI_HOST_CHATGPT ??
      process.env.RAPIDAPI_HOST ??
      "chatgpt-42.p.rapidapi.com";
    const endpoint = process.env.RAPIDAPI_CHAT_PATH ?? "/gpt4";
    const prompt = `Write a helpful two-sentence comment for a page about "${niche}".
Page context: ${context || "No page text was available."}
Mention this resource naturally: ${body.bridgeUrl}
Start with a concrete insight. No greeting, hype, guarantees, or sales language. Return only the comment text.`;
    const response = await fetch(`https://${host}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-key": rapidKey,
        "x-rapidapi-host": host,
      },
      body: JSON.stringify({ messages: [{ role: "user", content: prompt }], web_access: false }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error("Comment provider unavailable.");
    const data = (await response.json()) as {
      result?: string;
      message?: string;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const comment = data.result ?? data.message ?? data.choices?.[0]?.message?.content;
    if (!comment) throw new Error("Comment provider returned no text.");
    return NextResponse.json({ success: true, comment: comment.trim() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not generate a comment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
