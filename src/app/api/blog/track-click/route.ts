import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase } = await getApiUser();
  const body = (await request.json()) as { siteId?: unknown; postId?: unknown; linkUrl?: unknown };
  if (typeof body.siteId !== "string" || typeof body.linkUrl !== "string") return NextResponse.json({ error: "siteId and linkUrl are required." }, { status: 400 });
  try {
    const link = new URL(body.linkUrl);
    if (!["http:", "https:"].includes(link.protocol)) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid link." }, { status: 400 });
  }
  const { error } = await supabase.from("affiliate_clicks").insert({ site_id: body.siteId, post_id: typeof body.postId === "string" ? body.postId : null, link_url: body.linkUrl.slice(0, 2000) });
  if (error) return NextResponse.json({ error: "Could not record click." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

