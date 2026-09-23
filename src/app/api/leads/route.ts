import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const status = new URL(request.url).searchParams.get("status");
  let query = supabase.from("leads").select("*").eq("user_id", user.id).order("allocated_at", { ascending: false });
  if (status === "allocated" || status === "used" || status === "invalid") query = query.eq("status", status);
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: leads, error }, { data: usage }] = await Promise.all([
    query,
    supabase.from("usage_limits").select("searches_used").eq("user_id", user.id).eq("date", today).maybeSingle(),
  ]);
  if (error) return NextResponse.json({ error: "Could not load leads." }, { status: 500 });
  return NextResponse.json({ leads: leads ?? [], searchesUsed: usage?.searches_used ?? 0 });
}
