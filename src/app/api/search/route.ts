import { NextResponse } from "next/server";
import { expandKeywords } from "@/features/core-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("core-workflow");
  if (blocked) return blocked;

  try {
    const { supabase, user } = await getApiUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const keyword = typeof body.keyword === "string" ? body.keyword.trim() : "";

    if (!keyword) {
      return NextResponse.json({ error: "Niche keyword required" }, { status: 400 });
    }
    if (keyword.length > 200) {
      return NextResponse.json({ error: "Keyword is too long" }, { status: 400 });
    }

    let variations: string[] = [];
    const { data: existingVariations } = await supabase
      .from("keyword_variations")
      .select("variations")
      .eq("parent_keyword", keyword)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingVariations) {
      variations = Array.isArray(existingVariations.variations)
        ? existingVariations.variations.filter((value: unknown): value is string => typeof value === "string" && value.trim().length > 0)
        : [];
    } else {
      variations = await expandKeywords(keyword);
      await supabase.from("keyword_variations").insert([
        {
          parent_keyword: keyword,
          variations,
          user_id: user.id,
        },
      ]);
    }

    if (variations.length === 0) {
      return NextResponse.json({ error: "No topic variations were generated" }, { status: 502 });
    }

    await supabase.from("search_history").insert([{ keyword, user_id: user.id }]);

    return NextResponse.json({ variations });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Search failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
