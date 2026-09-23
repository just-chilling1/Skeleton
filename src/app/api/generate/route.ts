import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson, sanitizeArticleHtml } from "@/features/article-wizard/lib/ai";

export const maxDuration = 300;

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as Record<string, unknown>;
    const topic = typeof input.topic === "string" ? input.topic.trim().slice(0, 240) : "";
    const niche = typeof input.niche === "string" ? input.niche.trim().slice(0, 120) : "";
    const affiliateLink = typeof input.affiliateLink === "string" ? input.affiliateLink.trim().slice(0, 2_000) : "";
    const tone = typeof input.tone === "string" ? input.tone : "authoritative";
    const length = typeof input.length === "string" ? input.length : "medium";
    const platforms = Array.isArray(input.platforms)
      ? input.platforms.filter((value): value is string => typeof value === "string").slice(0, 5)
      : ["linkedin"];
    const productInfo = input.productInfo && typeof input.productInfo === "object"
      ? input.productInfo as Record<string, unknown>
      : null;
    if (!topic || !niche) return NextResponse.json({ error: "Topic and niche are required." }, { status: 400 });

    const prompt = `Write a useful, original SEO article in ${tone} tone about "${topic}" for the ${niche} niche. Aim for ${length} length.
Use HTML only: <p>, <h2>, <h3>, <ul>, <li>, <strong>, and <em>. Do not invent statistics, testimonials, or guarantees.
Make this suitable for ${platforms.join(", ")}.
${productInfo ? `Use these verified details when relevant: ${JSON.stringify(productInfo).slice(0, 2_000)}` : ""}
${affiliateLink ? `Naturally include this promotional URL once in a helpful CTA: ${affiliateLink}` : "Include a practical, non-promotional CTA."}
Return only JSON with exactly these string fields: {"hook":"...","body":"...","cta":"..."}.`;
    const raw = await callTextModel([
      { role: "system", content: "You are a careful SEO editor. Return valid JSON only." },
      { role: "user", content: prompt },
    ]);
    const parsed = parseJson<{ hook?: unknown; body?: unknown; cta?: unknown }>(raw);
    const hook = sanitizeArticleHtml(typeof parsed?.hook === "string" ? parsed.hook : "");
    const body = sanitizeArticleHtml(typeof parsed?.body === "string" ? parsed.body : raw);
    const cta = sanitizeArticleHtml(typeof parsed?.cta === "string" ? parsed.cta : "");
    return NextResponse.json({ hook, body, cta, fullContent: [hook, body, cta].filter(Boolean).join("\n\n") });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not generate article.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
