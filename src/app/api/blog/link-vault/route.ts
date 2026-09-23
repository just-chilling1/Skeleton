import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { cleanAffiliateLinks } from "@/features/blog-builder/lib/affiliate-url";
import type { ArmedLink } from "@/features/blog-builder/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("link_vault").select("links").eq("user_id", user.id).maybeSingle();
  return NextResponse.json({ links: Array.isArray(data?.links) ? data.links : [] });
}

export async function PUT(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { links?: unknown };
  if (!Array.isArray(body.links)) return NextResponse.json({ error: "links must be an array" }, { status: 400 });
  const links = cleanAffiliateLinks(body.links.filter((item): item is ArmedLink => Boolean(item && typeof item === "object" && typeof (item as ArmedLink).url === "string")).slice(0, 50));
  const { data, error } = await supabase.from("link_vault").upsert({ user_id: user.id, links, updated_at: new Date().toISOString() }, { onConflict: "user_id" }).select("links").single();
  if (error) return NextResponse.json({ error: "Could not save link vault." }, { status: 500 });
  return NextResponse.json({ links: data.links });
}

