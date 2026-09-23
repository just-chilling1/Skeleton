import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

function authGuard() {
  return featureApiGuard("article-publish");
}

export async function GET() {
  const blocked = authGuard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("snippets").select("*").eq("user_id", user.id).order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load snippets." }, { status: 500 });
  return NextResponse.json({ snippets: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = authGuard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = (await request.json()) as { title?: unknown; body?: unknown; kind?: unknown };
  const title = typeof input.title === "string" ? input.title.trim().slice(0, 120) : "";
  const body = typeof input.body === "string" ? input.body.trim().slice(0, 5_000) : "";
  if (!title || !body) return NextResponse.json({ error: "Title and body are required." }, { status: 400 });
  const { data, error } = await supabase.from("snippets").insert({ user_id: user.id, title, body, kind: input.kind === "cta" ? "cta" : "snippet" }).select("*").single();
  if (error) return NextResponse.json({ error: "Could not save snippet." }, { status: 500 });
  return NextResponse.json({ snippet: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const blocked = authGuard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Snippet id is required." }, { status: 400 });
  const input = (await request.json()) as { title?: unknown; body?: unknown; kind?: unknown };
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof input.title === "string") update.title = input.title.trim().slice(0, 120);
  if (typeof input.body === "string") update.body = input.body.trim().slice(0, 5_000);
  if (input.kind !== undefined) update.kind = input.kind === "cta" ? "cta" : "snippet";
  const { data, error } = await supabase.from("snippets").update(update).eq("id", id).eq("user_id", user.id).select("*").single();
  if (error || !data) return NextResponse.json({ error: "Snippet not found." }, { status: 404 });
  return NextResponse.json({ snippet: data });
}

export async function DELETE(request: Request) {
  const blocked = authGuard();
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Snippet id is required." }, { status: 400 });
  const { error } = await supabase.from("snippets").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete snippet." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
