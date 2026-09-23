import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { slugify } from "@/features/article-wizard/lib/ai";

export const dynamic = "force-dynamic";

const columns =
  "id,user_id,title,content,body,niche,affiliate_link,platform,tone,length,status,hook,cta,images,seo_meta,slug,published_url,created_at,updated_at";

function guard() {
  return featureApiGuard("article-wizard");
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET() {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase.from("articles").select(columns).eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load articles." }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  try {
    const input = (await request.json()) as Record<string, unknown>;
    const title = typeof input.title === "string" ? input.title.trim().slice(0, 180) : "";
    const content = typeof input.content === "string" ? input.content.slice(0, 100_000) : "";
    if (!title || !content) return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
    const row = {
      user_id: user.id,
      title,
      content,
      body: content,
      niche: typeof input.niche === "string" ? input.niche.slice(0, 120) : null,
      affiliate_link: typeof input.affiliate_link === "string" ? input.affiliate_link.slice(0, 2_000) : null,
      platform: Array.isArray(input.platform) ? input.platform.filter((item): item is string => typeof item === "string").slice(0, 8) : [],
      tone: typeof input.tone === "string" ? input.tone.slice(0, 40) : "authoritative",
      length: typeof input.length === "string" ? input.length.slice(0, 20) : "medium",
      status: "draft",
      hook: typeof input.hook === "string" ? input.hook.slice(0, 2_000) : null,
      cta: typeof input.cta === "string" ? input.cta.slice(0, 2_000) : null,
      images: Array.isArray(input.images) ? input.images : [],
      seo_meta: input.seo_meta && typeof input.seo_meta === "object" ? input.seo_meta : null,
      slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 8)}`,
    };
    const { data, error } = await supabase.from("articles").insert(row).select(columns).single();
    if (error) throw error;
    return NextResponse.json({ article: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save article." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article id is required." }, { status: 400 });
  try {
    const input = (await request.json()) as Record<string, unknown>;
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const key of ["title", "content", "niche", "affiliate_link", "platform", "tone", "length", "hook", "cta", "images", "seo_meta", "published_url"]) {
      if (input[key] !== undefined) update[key] = input[key];
    }
    if (typeof input.content === "string") update.body = input.content;
    if (input.status === "draft" || input.status === "published") {
      update.status = input.status;
      if (input.status === "published") update.published_at = new Date().toISOString();
    }
    const { data, error } = await supabase.from("articles").update(update).eq("id", id).eq("user_id", user.id).select(columns).single();
    if (error || !data) return NextResponse.json({ error: "Article not found." }, { status: 404 });
    return NextResponse.json({ article: data });
  } catch {
    return NextResponse.json({ error: "Could not update article." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article id is required." }, { status: 400 });
  const { error } = await supabase.from("articles").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete article." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
