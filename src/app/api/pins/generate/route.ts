import { NextResponse } from "next/server";
import { makePins, isSchemaMissing } from "@/features/traffic-pins/lib/pins";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

async function loadSite(supabase: Awaited<ReturnType<typeof getApiUser>>["supabase"], userId: string, siteId: string) {
  const { data, error } = await supabase.from("sites").select("id, title, product_name, slug, status").eq("id", siteId).eq("user_id", userId).maybeSingle();
  return { data, error };
}

export async function GET(request: Request) {
  const blocked = featureApiGuard("traffic-pins");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const siteId = new URL(request.url).searchParams.get("siteId")?.trim() || "";
  if (!siteId) return NextResponse.json({ error: "siteId is required." }, { status: 400 });
  const { data: site, error: siteError } = await loadSite(supabase, user.id, siteId);
  if (siteError || !site) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  const { data: pins, error } = await supabase.from("site_pins").select("*").eq("user_id", user.id).eq("site_id", siteId).order("idx", { ascending: true });
  if (error) return NextResponse.json({ error: isSchemaMissing(error) ? "Run the asset traffic migration first." : error.message }, { status: isSchemaMissing(error) ? 503 : 500 });
  return NextResponse.json({ pins: pins ?? [], site });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("traffic-pins");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const siteId = typeof body.siteId === "string" ? body.siteId.trim() : "";
  if (!siteId) return NextResponse.json({ error: "siteId is required." }, { status: 400 });
  const { data: site, error: siteError } = await loadSite(supabase, user.id, siteId);
  if (siteError || !site) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  if (site.status !== "live") return NextResponse.json({ error: "Publish the money page before generating traffic pins." }, { status: 409 });
  const copies = makePins(String(site.product_name || site.title), 10);
  const batchId = crypto.randomUUID();
  const { data: pins, error } = await supabase.from("site_pins").insert(copies.map((pin, idx) => ({ user_id: user.id, site_id: siteId, batch_id: batchId, idx, headline: pin.headline, title: pin.title, description: pin.description, keywords: pin.keywords, image_url: `/api/pins/__PIN_ID__/image` }))).select("*");
  if (error) return NextResponse.json({ error: isSchemaMissing(error) ? "Run the asset traffic migration first." : error.message }, { status: isSchemaMissing(error) ? 503 : 500 });
  const saved = await Promise.all((pins ?? []).map(async (pin) => {
    const imageUrl = `/api/pins/${pin.id}/image`;
    await supabase.from("site_pins").update({ image_url: imageUrl }).eq("id", pin.id).eq("user_id", user.id);
    return { ...pin, image_url: imageUrl };
  }));
  if (body.regenerate) await supabase.from("site_pins").delete().eq("site_id", siteId).eq("user_id", user.id).neq("batch_id", batchId);
  return NextResponse.json({ pins: saved, batchId });
}
