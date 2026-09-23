import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET() {
  const blocked = featureApiGuard("core-workflow");
  if (blocked) return blocked;

  try {
    const { supabase, user } = await getApiUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [searches, analyses, variations] = await Promise.allSettled([
      supabase.from("search_history").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("analysis_results").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("keyword_variations").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    return NextResponse.json({
      totalSearches: searches.status === "fulfilled" ? searches.value.count ?? 0 : 0,
      nichesAnalyzed: analyses.status === "fulfilled" ? analyses.value.count ?? 0 : 0,
      keywordVariations: variations.status === "fulfilled" ? variations.value.count ?? 0 : 0,
    });
  } catch (error) {
    console.error("Stats Error:", error);
    return NextResponse.json({
      totalSearches: 0,
      nichesAnalyzed: 0,
      keywordVariations: 0,
    });
  }
}
