import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const siteId = new URL(request.url).searchParams.get("siteId");
  const query = supabase.from("sites").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  const { data: sites, error } = siteId ? await query.eq("id", siteId) : await query;
  if (error) return NextResponse.json({ error: "Could not load sites." }, { status: 500 });
  const site = sites?.[0] ?? null;
  let posts: unknown[] = [];
  if (site) {
    const result = await supabase.from("posts").select("*").eq("site_id", site.id).order("created_at", { ascending: true });
    posts = result.data ?? [];
  }
  return NextResponse.json({ sites: sites ?? [], site, posts });
}

export async function PATCH(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { siteId?: unknown; theme?: unknown; title?: unknown; tagline?: unknown };
  if (typeof body.siteId !== "string") return NextResponse.json({ error: "siteId is required." }, { status: 400 });
  const patch = { ...(typeof body.theme === "string" ? { theme: body.theme.slice(0, 40) } : {}), ...(typeof body.title === "string" ? { title: body.title.slice(0, 180) } : {}), ...(typeof body.tagline === "string" ? { tagline: body.tagline.slice(0, 240) } : {}) };
  const { data, error } = await supabase.from("sites").update(patch).eq("id", body.siteId).eq("user_id", user.id).select().single();
  if (error || !data) return NextResponse.json({ error: "Site not found." }, { status: 404 });
  return NextResponse.json({ site: data });
}

