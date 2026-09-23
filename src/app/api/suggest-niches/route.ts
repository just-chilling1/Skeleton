import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { seed?: unknown };
    const seed = typeof input.seed === "string" ? input.seed.trim().slice(0, 120) : "";
    const raw = await callTextModel([{ role: "user", content: `Suggest 8 focused, commercially useful content niches${seed ? ` related to "${seed}"` : ""}. Return JSON only: {"niches":["..."]}.` }]);
    const parsed = parseJson<{ niches?: unknown }>(raw);
    const niches = Array.isArray(parsed?.niches) ? parsed.niches.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 8) : [];
    return NextResponse.json({ niches });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not suggest niches." }, { status: 502 });
  }
}
