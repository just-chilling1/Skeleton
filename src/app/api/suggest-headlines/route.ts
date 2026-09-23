import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { niche?: unknown; topic?: unknown; previousHeadlines?: unknown; affiliateLink?: unknown; productInfo?: unknown };
    const niche = typeof input.niche === "string" ? input.niche.trim().slice(0, 120) : "";
    const topic = typeof input.topic === "string" ? input.topic.trim().slice(0, 200) : "";
    const affiliateLink = typeof input.affiliateLink === "string" ? input.affiliateLink.trim().slice(0, 2_000) : "";
    const productInfo = input.productInfo && typeof input.productInfo === "object" ? JSON.stringify(input.productInfo).slice(0, 2_000) : "";
    const previous = Array.isArray(input.previousHeadlines) ? input.previousHeadlines.filter((v): v is string => typeof v === "string").slice(0, 20) : [];
    if (!niche) return NextResponse.json({ error: "Niche is required." }, { status: 400 });
    const raw = await callTextModel([{ role: "user", content: `Suggest exactly five distinct, specific SEO article headlines for the niche "${niche}"${topic ? ` and topic "${topic}"` : ""}${affiliateLink ? ` for this promotional URL: ${affiliateLink}` : ""}${productInfo ? ` using these verified product details: ${productInfo}` : ""}. Avoid these previous suggestions: ${previous.join(" | ") || "none"}. Return JSON only: {"headlines":["..."]}.` }]);
    const parsed = parseJson<unknown>(raw);
    const values =
      Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object" && Array.isArray((parsed as { headlines?: unknown }).headlines)
          ? (parsed as { headlines: unknown[] }).headlines
          : [];
    const headlines = values
      .filter((v: unknown): v is string => typeof v === "string")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 5) ?? [];
    return NextResponse.json({ headlines });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not suggest headlines." }, { status: 502 });
  }
}
