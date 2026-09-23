import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson, stripHtml } from "@/features/article-wizard/lib/ai";

export async function POST(request: Request) {
  const blocked = featureApiGuard("premium-10x");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { title?: unknown; content?: unknown; link?: unknown };
    const title = typeof input.title === "string" ? input.title.slice(0, 180) : "";
    const content = typeof input.content === "string" ? stripHtml(input.content).slice(0, 1_500) : "";
    const link = typeof input.link === "string" ? input.link.slice(0, 2_000) : "";
    if (!title && !link) return NextResponse.json({ error: "Choose an article or provide a link." }, { status: 400 });
    const raw = await callTextModel([{ role: "user", content: `Create exactly 10 distinct, helpful social post variants about "${title || link}". Context: ${content}. Include this link naturally only when provided: ${link}. Return JSON only: {"posts":[{"hook":"...","body":"...","cta":"...","angle":"..."}]}. Avoid invented testimonials, guarantees, and spam.` }]);
    const parsed = parseJson<unknown>(raw);
    const values = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { posts?: unknown }).posts)
        ? (parsed as { posts: unknown[] }).posts
        : [];
    const posts = values
      .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
      .map((item, index) => ({
        hook: String(item.hook ?? ""),
        body: String(item.body ?? ""),
        cta: String(item.cta ?? (link ? `Learn more: ${link}` : "")),
        angle: String(item.angle ?? `Angle ${index + 1}`),
      }))
      .filter((post) => post.hook || post.body || post.cta)
      .slice(0, 10);
    return NextResponse.json({ posts });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate social posts." }, { status: 502 });
  }
}
