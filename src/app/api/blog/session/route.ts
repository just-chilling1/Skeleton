import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET() {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase.from("blog_builder_sessions").select("*").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load builder session." }, { status: 500 });
  return NextResponse.json({ session: data ?? null });
}

export async function PUT(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const body = (await request.json()) as Record<string, unknown>;
  const payload: Record<string, unknown> = { user_id: user.id, updated_at: new Date().toISOString() };
  const fields: Record<string, string> = { hobby: "hobby", territory: "territory", theme: "theme", step: "step", deployed: "deployed", siteId: "site_id", siteSlug: "site_slug", territoryChosen: "territory_chosen", linksArmed: "links_armed", selected_links: "selected_links" };
  for (const [input, column] of Object.entries(fields)) {
    if (body[input] !== undefined) payload[column] = body[input];
  }
  if (typeof payload.step === "number") payload.step = Math.max(0, Math.min(4, Math.trunc(payload.step)));
  const { data, error } = await supabase.from("blog_builder_sessions").upsert(payload, { onConflict: "user_id" }).select().single();
  if (error) return NextResponse.json({ error: "Could not save builder session." }, { status: 500 });
  return NextResponse.json({ session: data });
}

export async function DELETE() {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  await supabase.from("blog_builder_sessions").delete().eq("user_id", user.id);
  return NextResponse.json({ ok: true });
}

