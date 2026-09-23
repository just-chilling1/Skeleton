import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET() {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("searches").select("*, leads(*)").eq("user_id", user.id).eq("is_saved", true).order("last_searched_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load saved searches." }, { status: 500 });
  return NextResponse.json({ searches: data ?? [] });
}

export async function PATCH(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = (await request.json()) as { id?: unknown; isSaved?: unknown };
  if (typeof input.id !== "string" || typeof input.isSaved !== "boolean") return NextResponse.json({ error: "Search id and saved state are required." }, { status: 400 });
  const { data, error } = await supabase.from("searches").update({ is_saved: input.isSaved }).eq("id", input.id).eq("user_id", user.id).select("*").single();
  if (error) return NextResponse.json({ error: "Search not found." }, { status: 404 });
  return NextResponse.json({ search: data });
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Search id is required." }, { status: 400 });
  const { error } = await supabase.from("searches").update({ is_saved: false }).eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not remove saved search." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
