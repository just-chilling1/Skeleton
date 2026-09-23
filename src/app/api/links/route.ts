import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";
import { normaliseLinks, validateLinkInput } from "@/features/money-links-vault/lib/links";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function schemaMissing(error: { code?: string; message?: string } | null) {
  return error?.code === "42P01" || error?.message?.includes("link_vault");
}

async function readLinks(supabase: Awaited<ReturnType<typeof getApiUser>>["supabase"], userId: string) {
  const { data, error } = await supabase.from("link_vault").select("links").eq("user_id", userId).maybeSingle();
  return { links: normaliseLinks(data?.links), error };
}

async function writeLinks(supabase: Awaited<ReturnType<typeof getApiUser>>["supabase"], userId: string, links: unknown[]) {
  return supabase.from("link_vault").upsert(
    { user_id: userId, links, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  ).select("links").single();
}

export async function GET() {
  const blocked = featureApiGuard("money-links-vault");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { links, error } = await readLinks(supabase, user.id);
  if (error) return NextResponse.json({ error: schemaMissing(error) ? "Run the shared link vault migration first." : "Could not load links." }, { status: schemaMissing(error) ? 503 : 500 });
  return NextResponse.json({ links });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("money-links-vault");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const input = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  try {
    const { links, error: readError } = await readLinks(supabase, user.id);
    if (readError) return NextResponse.json({ error: schemaMissing(readError) ? "Run the shared link vault migration first." : "Could not load links." }, { status: schemaMissing(readError) ? 503 : 500 });
    if (links.length >= 200) return NextResponse.json({ error: "Link vault limit reached." }, { status: 409 });
    const link = validateLinkInput(input);
    const { data, error } = await writeLinks(supabase, user.id, [...links, link]);
    if (error || !data) return NextResponse.json({ error: "Could not save link." }, { status: 500 });
    return NextResponse.json({ link, links: normaliseLinks(data.links) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid link." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const blocked = featureApiGuard("money-links-vault");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Link id is required." }, { status: 400 });
  const input = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  try {
    const { links, error: readError } = await readLinks(supabase, user.id);
    if (readError) return NextResponse.json({ error: "Could not load links." }, { status: 500 });
    const existing = links.find((link) => link.id === id);
    if (!existing) return NextResponse.json({ error: "Link not found." }, { status: 404 });
    const link = validateLinkInput(input, existing);
    const { data, error } = await writeLinks(supabase, user.id, links.map((item) => item.id === id ? link : item));
    if (error || !data) return NextResponse.json({ error: "Could not update link." }, { status: 500 });
    return NextResponse.json({ link, links: normaliseLinks(data.links) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid link." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("money-links-vault");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Link id is required." }, { status: 400 });
  const { links, error: readError } = await readLinks(supabase, user.id);
  if (readError) return NextResponse.json({ error: "Could not load links." }, { status: 500 });
  if (!links.some((link) => link.id === id)) return NextResponse.json({ error: "Link not found." }, { status: 404 });
  const { error } = await writeLinks(supabase, user.id, links.filter((link) => link.id !== id));
  if (error) return NextResponse.json({ error: "Could not delete link." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
