import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { OFFER_TYPES } from "@/features/b2b-outreach/lib/constants";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function text(value: unknown, max = 2_000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET() {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase.from("offers").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load offers." }, { status: 500 });
  return NextResponse.json({ offers: data ?? [] });
}

export async function POST(request: Request) {
  return saveOffer(request, false);
}

export async function PUT(request: Request) {
  return saveOffer(request, true);
}

async function saveOffer(request: Request, update: boolean) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = text(body.name, 255);
    const description = text(body.description, 8_000);
    const type = text(body.type, 40);
    if (!name || !description || (type && !OFFER_TYPES.includes(type as (typeof OFFER_TYPES)[number]))) {
      return NextResponse.json({ error: "Name, description, and a valid offer type are required." }, { status: 400 });
    }
    const values = {
      name,
      description,
      link: text(body.link, 2_000) || null,
      notes: text(body.notes, 2_000) || null,
      type: (type || OFFER_TYPES[0]) as (typeof OFFER_TYPES)[number],
    };
    const id = text(body.id, 100);
    if (update && !id) return NextResponse.json({ error: "Offer id is required." }, { status: 400 });
    const query = update
      ? supabase.from("offers").update(values).eq("id", id).eq("user_id", user.id)
      : supabase.from("offers").insert({ ...values, user_id: user.id });
    const { data, error } = await query.select("*").single();
    if (error) return NextResponse.json({ error: update ? "Offer not found." : "Could not save offer." }, { status: update ? 404 : 500 });
    await supabase.from("activity_logs").insert({
      user_id: user.id,
      action: update ? "offer_updated" : "offer_created",
      description: `${update ? "Updated" : "Created"} offer: ${name}`,
    });
    return NextResponse.json({ offer: data }, { status: update ? 200 : 201 });
  } catch {
    return NextResponse.json({ error: "Invalid offer request." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Offer id is required." }, { status: 400 });
  const { error } = await supabase.from("offers").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete offer." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
