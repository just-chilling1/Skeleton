import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET() {
  const blocked = featureApiGuard("premium-recurring");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.from("recurring_articles").select("*").eq("seeded", true).order("id");
  if (error) return NextResponse.json({ error: "Could not load articles." }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}
