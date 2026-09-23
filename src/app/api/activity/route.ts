import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

const actions = ["lead_allocated", "email_generated", "email_saved", "offer_created", "offer_updated"] as const;

export async function GET(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const action = new URL(request.url).searchParams.get("action");
  let query = supabase.from("activity_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
  if (action && actions.includes(action as (typeof actions)[number])) query = query.eq("action", action);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load activity." }, { status: 500 });
  return NextResponse.json({ activities: data ?? [] });
}
