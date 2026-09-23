import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";

export async function POST(request: Request) {
  const blocked = featureApiGuard("premium-dfy-profit");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { affiliateLink?: unknown; niche?: unknown };
    const affiliateLink = typeof body.affiliateLink === "string" ? body.affiliateLink.trim() : "";
    const niche = typeof body.niche === "string" ? body.niche.trim().slice(0, 120) : "";
    if (!affiliateLink || !niche) return NextResponse.json({ error: "Affiliate link and niche are required." }, { status: 400 });

    const raw = await callTextModel([
      {
        role: "user",
        content: `Create a done-for-you profit campaign for niche "${niche}" promoting ${affiliateLink}. Return JSON only: {"salesPageHtml":"<section>...</section>","articleHtml":"<article>...</article>","posts":["post 1","post 2","post 3"]}.`,
      },
    ]);
    const parsed = parseJson<{ salesPageHtml?: string; articleHtml?: string; posts?: string[] }>(raw);
    const salesPageHtml = typeof parsed?.salesPageHtml === "string" ? parsed.salesPageHtml : `<section><h2>${niche} offer</h2><p>Get started today.</p></section>`;
    const articleHtml = typeof parsed?.articleHtml === "string" ? parsed.articleHtml : `<article><h2>Why ${niche} works now</h2><p>Actionable guide for beginners.</p></article>`;
    const posts = Array.isArray(parsed?.posts) ? parsed.posts.filter((item) => typeof item === "string").slice(0, 5) : [];

    const { data, error } = await supabase
      .from("dfy_profit_campaigns")
      .insert({ user_id: user.id, affiliate_link: affiliateLink, niche, sales_page_html: salesPageHtml, article_html: articleHtml, posts })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: "Could not save campaign." }, { status: 500 });
    return NextResponse.json({ campaign: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate campaign." }, { status: 502 });
  }
}
