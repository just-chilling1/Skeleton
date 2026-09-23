import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

function guard() { return featureApiGuard("premium-automation"); }

export async function GET() {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("scheduled_posts").select("*, articles(title)").eq("user_id", user.id).order("scheduled_at");
  if (error) return NextResponse.json({ error: "Could not load schedule." }, { status: 500 });
  return NextResponse.json({ scheduledPosts: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = (await request.json()) as { articleId?: unknown; scheduledAt?: unknown; notes?: unknown };
  if (typeof input.articleId !== "string" || typeof input.scheduledAt !== "string") return NextResponse.json({ error: "Article and date are required." }, { status: 400 });
  const { data: article } = await supabase.from("articles").select("id").eq("id", input.articleId).eq("user_id", user.id).maybeSingle();
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  const { data, error } = await supabase.from("scheduled_posts").insert({ user_id: user.id, article_id: input.articleId, scheduled_at: input.scheduledAt, notes: typeof input.notes === "string" ? input.notes.slice(0, 500) : null }).select("*").single();
  if (error) return NextResponse.json({ error: "Could not schedule article." }, { status: 500 });
  return NextResponse.json({ scheduledPost: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Schedule id is required." }, { status: 400 });
  const input = (await request.json()) as { scheduledAt?: unknown; status?: unknown; notes?: unknown };
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof input.scheduledAt === "string") update.scheduled_at = input.scheduledAt;
  if (input.status === "planned" || input.status === "completed" || input.status === "cancelled") update.status = input.status;
  if (typeof input.notes === "string") update.notes = input.notes.slice(0, 500);
  const { data, error } = await supabase.from("scheduled_posts").update(update).eq("id", id).eq("user_id", user.id).select("*").single();
  if (error || !data) return NextResponse.json({ error: "Schedule item not found." }, { status: 404 });
  return NextResponse.json({ scheduledPost: data });
}

export async function DELETE(request: Request) {
  const blocked = guard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Schedule id is required." }, { status: 400 });
  const { error } = await supabase.from("scheduled_posts").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not remove schedule item." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
