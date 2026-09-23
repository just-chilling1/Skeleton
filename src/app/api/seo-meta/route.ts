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
    const input = (await request.json()) as { title?: unknown; content?: unknown };
    const title = typeof input.title === "string" ? input.title.trim().slice(0, 180) : "";
    const content = typeof input.content === "string" ? input.content.replace(/<[^>]+>/g, " ").slice(0, 1_000) : "";
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
    const raw = await callTextModel([{ role: "user", content: `Create SEO metadata for this article. Title: ${title}. Excerpt: ${content}. Return JSON only: {"metaTitle":"max 60 characters","metaDescription":"max 155 characters","keywords":["5-10 phrases"],"ogTitle":"...","ogDescription":"..."}.` }]);
    const parsed = parseJson<Record<string, unknown>>(raw) ?? {};
    return NextResponse.json({
      metaTitle: typeof parsed.metaTitle === "string" ? parsed.metaTitle.slice(0, 70) : title,
      metaDescription: typeof parsed.metaDescription === "string" ? parsed.metaDescription.slice(0, 170) : "",
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords.filter((item): item is string => typeof item === "string").slice(0, 10) : [],
      ogTitle: typeof parsed.ogTitle === "string" ? parsed.ogTitle.slice(0, 100) : title,
      ogDescription: typeof parsed.ogDescription === "string" ? parsed.ogDescription.slice(0, 200) : "",
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate SEO metadata." }, { status: 502 });
  }
}
