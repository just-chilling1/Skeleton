import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";
import type { CommentPackInput, CommentPackVariant, CommentPackVideo } from "@/features/comment-pack/lib/types";
import { slugifyPackTitle } from "@/features/comment-pack/lib/generate";

export const dynamic = "force-dynamic";

const columns = "id,user_id,title,niche,destination_url,videos,variants,share_slug,created_at,updated_at";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function missingSchema(error: { code?: string; message?: string } | null) {
  return error?.code === "42P01" || error?.message?.includes("comment_packs");
}

function stringValue(value: unknown, fallback = "", max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}

function isVideo(value: unknown): value is CommentPackVideo {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CommentPackVideo>;
  if (typeof item.id !== "string" || typeof item.title !== "string" || typeof item.url !== "string") return false;
  try {
    const url = new URL(item.url);
    return ["http:", "https:"].includes(url.protocol) && ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(url.hostname);
  } catch {
    return false;
  }
}

function isVariant(value: unknown): value is CommentPackVariant {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CommentPackVariant>;
  return typeof item.id === "string" && typeof item.label === "string" && typeof item.text === "string";
}

function schemaMessage(error: { code?: string; message?: string } | null) {
  return missingSchema(error) ? "Run the comment-pack migration first." : "Could not access comment packs.";
}

export async function GET() {
  const blocked = featureApiGuard("comment-pack");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase.from("comment_packs").select(columns).eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: schemaMessage(error) }, { status: missingSchema(error) ? 503 : 500 });
  return NextResponse.json({ packs: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("comment-pack");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();

  const input = (await request.json().catch(() => ({}))) as CommentPackInput;
  const title = stringValue(input.title, "Untitled comment pack", 140);
  const niche = stringValue(input.niche, "", 120);
  const destinationUrl = stringValue(input.destinationUrl, "", 2_000);
  const videos = Array.isArray(input.videos) ? input.videos.filter(isVideo).slice(0, 12) : [];
  const variants = Array.isArray(input.variants) ? input.variants.filter(isVariant).slice(0, 12) : [];
  if (!niche || !destinationUrl || !variants.length) {
    return NextResponse.json({ error: "A topic, destination URL, and at least one variant are required." }, { status: 400 });
  }
  try {
    const parsedUrl = new URL(destinationUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error();
  } catch {
    return NextResponse.json({ error: "Enter a valid destination URL." }, { status: 400 });
  }

  const shareSlug = `${slugifyPackTitle(title)}-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase.from("comment_packs").insert({
    user_id: user.id,
    title,
    niche,
    destination_url: destinationUrl,
    videos,
    variants,
    share_slug: shareSlug,
    is_shared: true,
  }).select(columns).single();
  if (error || !data) return NextResponse.json({ error: schemaMessage(error) }, { status: error && missingSchema(error) ? 503 : 500 });
  return NextResponse.json({ pack: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("comment-pack");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Pack id is required." }, { status: 400 });
  const { error } = await supabase.from("comment_packs").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: schemaMessage(error) }, { status: missingSchema(error) ? 503 : 500 });
  return NextResponse.json({ ok: true });
}
