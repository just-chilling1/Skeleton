import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-publish");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { platform?: unknown; articleTitle?: unknown; articleContent?: unknown; niche?: unknown };
    const platform = typeof input.platform === "string" ? input.platform : "social";
    const title = typeof input.articleTitle === "string" ? input.articleTitle.slice(0, 200) : "";
    const content = typeof input.articleContent === "string" ? input.articleContent.replace(/<[^>]+>/g, " ").slice(0, 900) : "";
    if (!title) return NextResponse.json({ error: "Article title is required." }, { status: 400 });
    const raw = await callTextModel([{ role: "user", content: `Suggest 5-8 discoverability tags for this ${platform} article. Title: ${title}. Niche: ${String(input.niche ?? "")}. Excerpt: ${content}. Return JSON only: {"tags":[{"tag":"...","reason":"..."}]}.` }]);
    const parsed = parseJson<{ tags?: unknown }>(raw);
    const tags = Array.isArray(parsed?.tags)
      ? parsed.tags
          .filter((item): item is { tag?: unknown; reason?: unknown } => !!item && typeof item === "object")
          .map((item) => ({ tag: String(item.tag ?? "").trim(), reason: String(item.reason ?? "").trim() }))
          .filter((item) => item.tag)
          .slice(0, 8)
      : [];
    return NextResponse.json({ tags, platform });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not suggest tags." }, { status: 502 });
  }
}
