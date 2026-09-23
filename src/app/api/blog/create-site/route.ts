import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { cleanAffiliateLinks } from "@/features/blog-builder/lib/affiliate-url";
import { slugify } from "@/features/blog-builder/lib/seo";
import type { ArmedLink } from "@/features/blog-builder/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as Record<string, unknown>;
  const hobby = typeof body.hobby === "string" ? body.hobby.trim().slice(0, 120) : "";
  const territory = typeof body.territory === "string" ? body.territory.trim().slice(0, 120) : hobby;
  const theme = typeof body.theme === "string" ? body.theme.slice(0, 40) : "editorial";
  const links = Array.isArray(body.armedLinks) ? cleanAffiliateLinks(body.armedLinks as ArmedLink[]) : [];
  if (!hobby) return NextResponse.json({ error: "A topic is required." }, { status: 400 });
  const slug = `${slugify(territory || hobby)}-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase.from("sites").insert({ user_id: user.id, hobby, territory, title: `${territory || hobby} Journal`, tagline: `Practical ideas and guides about ${territory || hobby}.`, slug, theme, armed_links: links, status: "draft" }).select().single();
  if (error) return NextResponse.json({ error: "Could not create hosted site." }, { status: 500 });
  await supabase.from("blog_builder_sessions").upsert({ user_id: user.id, hobby, territory, theme, selected_links: links, links_armed: links.length > 0, site_id: data.id, site_slug: data.slug, deployed: false, step: 3, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  return NextResponse.json({ site: data }, { status: 201 });
}

