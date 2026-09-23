import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { escapeHtml, slugify } from "@/features/blog-builder/lib/seo";
import type { ArmedLink } from "@/features/blog-builder/types";

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { siteId?: unknown; topic?: { title?: unknown; slug?: unknown; isPillar?: unknown } };
  if (typeof body.siteId !== "string" || !body.topic || typeof body.topic.title !== "string") return NextResponse.json({ error: "siteId and topic are required." }, { status: 400 });
  const { data: site } = await supabase.from("sites").select("id,user_id,territory,hobby,armed_links").eq("id", body.siteId).eq("user_id", user.id).single();
  if (!site) return NextResponse.json({ error: "Site not found." }, { status: 404 });
  const title = body.topic.title.trim().slice(0, 180);
  const slug = typeof body.topic.slug === "string" ? slugify(body.topic.slug) : slugify(title);
  const niche = String(site.territory || site.hobby);
  const links = Array.isArray(site.armed_links) ? site.armed_links as ArmedLink[] : [];
  const destination = links[0]?.url;
  const cta = destination ? `<p><a href="${escapeHtml(destination)}" rel="nofollow sponsored">Explore the recommended resources</a> and choose what fits your needs.</p>` : "";
  const html = `<p>Learning about <strong>${escapeHtml(niche)}</strong> is easier when you start with a clear plan.</p><h2>Start with the basics</h2><p>This guide breaks the topic into useful, manageable decisions so you can make progress without unnecessary complexity.</p><h2>Build a repeatable approach</h2><p>Compare options, keep notes on what works, and revisit your choices as your experience grows. The best system is one you can use consistently.</p>${cta}`;
  const post = { site_id: site.id, user_id: user.id, title, slug, html, excerpt: `A practical guide to ${niche}.`, meta_description: `Practical ${niche} advice, ideas, and next steps.`, is_pillar: Boolean(body.topic.isPillar), status: "draft" };
  const { data, error } = await supabase.from("posts").upsert(post, { onConflict: "site_id,slug" }).select().single();
  if (error) return NextResponse.json({ error: "Could not save generated post." }, { status: 500 });
  return NextResponse.json({ post: data });
}

