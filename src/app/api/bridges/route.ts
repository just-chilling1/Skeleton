import { NextResponse } from "next/server";
import {
  isHttpUrl,
  slugify,
  type ReviewContent,
  type ScrapedProduct,
} from "@/features/wealth-sync/lib/bridge-content";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET() {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("bridges")
    .select("id, slug, public_slug, title, description, image_url, affiliate_url, niche, status, created_at, updated_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load bridges." }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();

  try {
    const body = (await request.json()) as {
      affiliateUrl?: unknown;
      product?: Partial<ScrapedProduct>;
      content?: Partial<ReviewContent>;
    };
    if (!isHttpUrl(body.affiliateUrl) || !body.product?.title) {
      return NextResponse.json({ error: "A valid URL and analyzed product are required." }, { status: 400 });
    }

    const title = body.product.title.slice(0, 255);
    const niche =
      typeof body.content?.product_niche === "string"
        ? body.content.product_niche.slice(0, 120)
        : "General";
    const slug = `${slugify(title)}-${crypto.randomUUID().slice(0, 8)}`;
    const row = {
      user_id: user.id,
      slug,
      public_slug: slug,
      title,
      description:
        typeof body.product.description === "string"
          ? body.product.description.slice(0, 1_000)
          : "",
      image_url: typeof body.product.image === "string" ? body.product.image : null,
      affiliate_url: body.affiliateUrl,
      content: body.content ?? {},
      niche,
      status: "live",
      traffic: "0",
      earnings: "$0.00",
    };
    const { data, error } = await supabase
      .from("bridges")
      .insert(row)
      .select("id, slug, public_slug, title, niche, status")
      .single();
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save the bridge." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();

  try {
    const body = (await request.json()) as {
      id?: unknown;
      niche?: unknown;
      status?: unknown;
    };
    if (typeof body.id !== "string") {
      return NextResponse.json({ error: "Bridge id is required." }, { status: 400 });
    }
    const updates: { niche?: string; status?: "live" | "paused" } = {};
    if (typeof body.niche === "string") updates.niche = body.niche.trim().slice(0, 120);
    if (body.status === "live" || body.status === "paused") updates.status = body.status;
    if (!Object.keys(updates).length) {
      return NextResponse.json({ error: "No supported changes supplied." }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("bridges")
      .update(updates)
      .eq("id", body.id)
      .eq("user_id", user.id)
      .select("id, slug, public_slug, title, niche, status")
      .single();
    if (error) return NextResponse.json({ error: "Bridge not found." }, { status: 404 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Could not update the bridge." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const body = (await request.json()) as { id?: unknown };
  if (typeof body.id !== "string") {
    return NextResponse.json({ error: "Bridge id is required." }, { status: 400 });
  }
  const { error } = await supabase
    .from("bridges")
    .delete()
    .eq("id", body.id)
    .eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete the bridge." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
