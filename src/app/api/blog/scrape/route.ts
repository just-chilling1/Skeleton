import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export const runtime = "nodejs";

function textFromHtml(html: string): string {
  return html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { url?: unknown };
  if (typeof body.url !== "string") return NextResponse.json({ error: "url is required." }, { status: 400 });
  let url: URL;
  try { url = new URL(body.url); } catch { return NextResponse.json({ error: "A valid URL is required." }, { status: 400 }); }
  if (!["http:", "https:"].includes(url.protocol) || ["localhost", "127.0.0.1", "::1", "0.0.0.0"].includes(url.hostname.toLowerCase())) return NextResponse.json({ error: "That URL host is not allowed." }, { status: 400 });
  const urlKey = createHash("sha256").update(url.toString()).digest("hex");
  const cached = await supabase.from("blog_scrape_cache").select("data,fetched_at").eq("url_key", urlKey).maybeSingle();
  if (cached.data && Date.now() - new Date(cached.data.fetched_at).getTime() < 7 * 24 * 60 * 60 * 1000) return NextResponse.json({ data: cached.data.data, cached: true });
  try {
    const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; ContentReader/1.0)" }, signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return NextResponse.json({ error: "Could not read that page." }, { status: 502 });
    const html = await response.text();
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
    const description = html.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']*)["']/i)?.[1] ?? "";
    const data = { title: textFromHtml(title).slice(0, 240), description: textFromHtml(description).slice(0, 1000), text: textFromHtml(html).slice(0, 4000) };
    await supabase.from("blog_scrape_cache").upsert({ url_key: urlKey, source_url: url.toString(), data, fetched_at: new Date().toISOString() });
    return NextResponse.json({ data, cached: false });
  } catch {
    return NextResponse.json({ error: "The page could not be scanned." }, { status: 502 });
  }
}

