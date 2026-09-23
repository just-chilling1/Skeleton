import { NextResponse } from "next/server";
import {
  generateProductReview,
  type ScrapedProduct,
} from "@/features/wealth-sync/lib/bridge-content";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { bridgeId?: unknown };
    if (typeof body.bridgeId !== "string") {
      return NextResponse.json({ error: "Bridge id is required." }, { status: 400 });
    }
    const { data: bridge, error: fetchError } = await supabase
      .from("bridges")
      .select("id, title, description, image_url, affiliate_url, content, niche")
      .eq("id", body.bridgeId)
      .eq("user_id", user.id)
      .single();
    if (fetchError || !bridge) {
      return NextResponse.json({ error: "Bridge not found." }, { status: 404 });
    }

    const product: ScrapedProduct = {
      title: bridge.title,
      description: bridge.description ?? "",
      image: bridge.image_url ?? null,
    };
    const content = await generateProductReview(
      bridge.affiliate_url,
      product,
      bridge.niche ?? undefined
    );
    const { data, error } = await supabase
      .from("bridges")
      .update({
        content: { ...(bridge.content ?? {}), ...content },
        description: content.summary.slice(0, 1_000),
        niche: content.product_niche,
        status: "live",
      })
      .eq("id", bridge.id)
      .eq("user_id", user.id)
      .select("id, slug, public_slug, title, description, niche, status, content")
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Could not optimize the bridge." }, { status: 500 });
  }
}
