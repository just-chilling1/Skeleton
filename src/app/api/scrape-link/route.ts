import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { url?: unknown };
    const value = typeof input.url === "string" ? input.url.trim() : "";
    const target = new URL(value);
    if (!["http:", "https:"].includes(target.protocol)) throw new Error("A valid HTTP URL is required.");
    if (["localhost", "127.0.0.1", "::1", "0.0.0.0"].includes(target.hostname.toLowerCase())) {
      throw new Error("That URL host is not allowed.");
    }
    const scraperKey = process.env.SCRAPERAPI_KEY ?? process.env.SCRAPER_API_KEY;
    const fetchUrl = scraperKey ? `https://api.scraperapi.com/?api_key=${encodeURIComponent(scraperKey)}&url=${encodeURIComponent(value)}` : value;
    const response = await fetch(fetchUrl, { headers: scraperKey ? undefined : { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return NextResponse.json({ error: "Could not read that URL." }, { status: 502 });
    const html = await response.text();
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() ?? "";
    const description = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() ?? "";
    const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() ?? "";
    const ogDescription = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() ?? "";
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() ?? "";
    const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]
      ?.replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim() ?? "";
    return NextResponse.json({ productInfo: {
      title: (ogTitle || title || h1).slice(0, 240),
      description: (ogDescription || description).slice(0, 1_000),
      h1: h1.slice(0, 240),
      bodySnippet: body.slice(0, 500),
    }});
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not scrape URL." }, { status: 400 });
  }
}
