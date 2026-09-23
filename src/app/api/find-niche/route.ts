import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuardAny } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";
import type { NicheSuggestion } from "@/features/product-wizard/lib/types";

export async function POST(request: Request) {
  const blocked = featureApiGuardAny("niche-finder", "product-wizard");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { interest?: unknown };
    const interest = typeof body.interest === "string" ? body.interest.trim().slice(0, 120) : "";
    if (!interest) return NextResponse.json({ error: "Interest is required." }, { status: 400 });

    const raw = await callTextModel([
      {
        role: "user",
        content: `Based on the interest "${interest}", return JSON only with 4 profitable digital product niches. Schema: {"niches":[{"niche":"string","subniches":["string"],"marketSize":"Small|Medium|Large|Huge","competition":"Low|Medium|High","profitPotential":"$|$$|$$$|$$$$","description":"string"}]}`,
      },
    ]);
    const parsed = parseJson<{ niches?: NicheSuggestion[] }>(raw);
    const niches = Array.isArray(parsed?.niches) ? parsed.niches.slice(0, 5) : [];
    return NextResponse.json({ niches });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not find niches." }, { status: 502 });
  }
}
