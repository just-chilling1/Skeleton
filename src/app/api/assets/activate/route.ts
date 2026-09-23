import { NextResponse } from "next/server";
import { activateAsset } from "@/features/asset-activator/lib/activation";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = featureApiGuard("asset-activator");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  try {
    const result = await activateAsset({ supabase, userId: user.id, ...body });
    return NextResponse.json({ assetId: result.site.id, site: result.site }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Activation failed." }, { status: 400 });
  }
}
