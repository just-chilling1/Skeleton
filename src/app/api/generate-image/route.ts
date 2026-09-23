import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuardAny } from "@/lib/feature-api-guard";
import { generateImage } from "@/features/image-forge/lib/generate";

export async function POST(request: Request) {
  const blocked = featureApiGuardAny("article-images", "image-forge");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { prompt?: unknown };
    const prompt = typeof input.prompt === "string" ? input.prompt.trim().slice(0, 2_800) : "";
    if (!prompt) return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    const url = await generateImage(prompt);
    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not generate image.";
    const status = message.includes("not configured") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
