import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST() {
  const blocked = featureApiGuard("extraction-workflow");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const opportunities = 12 + Math.floor(Math.random() * 18);
  const { data, error } = await supabase.from("extraction_sessions").upsert({ user_id: user.id, connected: true, scanned: true, extracted: false, step: 2, opportunities, commissions_found: opportunities, scan_status: "ready", updated_at: new Date().toISOString() }, { onConflict: "user_id" }).select().single();
  if (error) return NextResponse.json({ error: "Could not save scan status." }, { status: 500 });
  return NextResponse.json({ status: "ready", opportunities, session: data });
}

