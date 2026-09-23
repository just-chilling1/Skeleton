import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ assetId: string }> }) {
  const blocked = featureApiGuard("money-page");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("sites").update({ status: "live" }).eq("id", (await context.params).assetId).eq("user_id", user.id).select("*").single();
  if (error || !data) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  return NextResponse.json({ site: data, published: true });
}
