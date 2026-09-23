import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { leadId?: string | null; offerId?: string | null; subject?: string; body?: string; followUp?: string; tone?: string };
    const subject = input.subject?.trim().slice(0, 500) ?? "";
    const body = input.body?.trim().slice(0, 20_000) ?? "";
    if (!subject || !body) return NextResponse.json({ error: "Subject and body are required." }, { status: 400 });
    if (input.leadId) {
      const { data } = await supabase.from("leads").select("id").eq("id", input.leadId).eq("user_id", user.id).maybeSingle();
      if (!data) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    if (input.offerId) {
      const { data } = await supabase.from("offers").select("id").eq("id", input.offerId).eq("user_id", user.id).maybeSingle();
      if (!data) return NextResponse.json({ error: "Offer not found." }, { status: 404 });
    }
    const tone = input.tone === "friendly" || input.tone === "direct" ? input.tone : "professional";
    const { data: email, error } = await supabase.from("email_templates").insert({
      user_id: user.id,
      lead_id: input.leadId || null,
      offer_id: input.offerId || null,
      subject,
      body,
      follow_up: input.followUp?.trim().slice(0, 10_000) || null,
      tone,
    }).select("*").single();
    if (error) return NextResponse.json({ error: "Could not save email." }, { status: 500 });
    await supabase.from("activity_logs").insert({ user_id: user.id, action: "email_saved", description: `Saved email: ${subject}`, metadata: { email_id: email.id, lead_id: input.leadId ?? null } });
    return NextResponse.json({ email }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid email request." }, { status: 400 });
  }
}
