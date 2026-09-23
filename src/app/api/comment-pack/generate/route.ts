import { NextResponse } from "next/server";
import { generateCommentVariants } from "@/features/comment-pack/lib/generate";
import type { CommentPackVideo } from "@/features/comment-pack/lib/types";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export async function POST(request: Request) {
  const blocked = featureApiGuard("comment-pack");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as {
    niche?: unknown;
    destinationUrl?: unknown;
    video?: unknown;
    count?: unknown;
  };
  const niche = typeof body.niche === "string" ? body.niche.trim().slice(0, 120) : "";
  const destinationUrl = typeof body.destinationUrl === "string" ? body.destinationUrl.trim().slice(0, 2_000) : "";
  if (!niche || !destinationUrl) {
    return NextResponse.json({ error: "Topic and destination URL are required." }, { status: 400 });
  }
  try {
    const parsedUrl = new URL(destinationUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("Destination URL must use http or https.");
  } catch {
    return NextResponse.json({ error: "Enter a valid destination URL." }, { status: 400 });
  }

  const video = body.video && typeof body.video === "object" && typeof (body.video as { title?: unknown }).title === "string"
    ? body.video as CommentPackVideo
    : null;
  const count = typeof body.count === "number" ? body.count : 5;
  return NextResponse.json({ variants: generateCommentVariants(niche, destinationUrl, video, count) });
}
