import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { siteId?: unknown };
  if (typeof body.siteId !== "string") return NextResponse.json({ error: "siteId is required." }, { status: 400 });
  const { data: site, error: siteError } = await supabase.from("sites").update({ status: "live" }).eq("id", body.siteId).eq("user_id", user.id).select().single();
  if (siteError || !site) return NextResponse.json({ error: "Site not found." }, { status: 404 });
  await supabase.from("posts").update({ status: "live" }).eq("site_id", site.id).eq("user_id", user.id);
  await supabase.from("blog_builder_sessions").update({ deployed: true, step: 4, site_id: site.id, site_slug: site.slug, updated_at: new Date().toISOString() }).eq("user_id", user.id);
  return NextResponse.json({ site });
}

