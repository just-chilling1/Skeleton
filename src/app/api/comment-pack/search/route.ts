import { NextResponse } from "next/server";
import { searchYouTubeVideos } from "@/features/comment-pack/lib/youtube";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = featureApiGuard("comment-pack");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { query?: unknown };
  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query) return NextResponse.json({ error: "A search topic is required." }, { status: 400 });
  if (query.length > 160) return NextResponse.json({ error: "Search topic is too long." }, { status: 400 });

  try {
    const videos = await searchYouTubeVideos(query);
    return NextResponse.json({ videos });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not search YouTube.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
