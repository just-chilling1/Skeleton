import { NextResponse } from "next/server";
import { analyzeProductUrl } from "@/features/wealth-sync/lib/bridge-content";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;

  try {
    const { user } = await getApiUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }
    const data = await analyzeProductUrl(body.url.trim());
    return NextResponse.json({ data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "URL analysis failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
