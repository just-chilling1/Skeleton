import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { leadId?: unknown };
  if (typeof body.leadId !== "string" || !body.leadId) return NextResponse.json({ error: "Lead id is required." }, { status: 400 });
  const { error } = await supabase.from("leads").update({ status: "used" }).eq("id", body.leadId).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not update lead." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
