import { NextResponse } from "next/server";
import { brand } from "@/config/brand.config";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { DAILY_EMAIL_LIMIT } from "@/features/b2b-outreach/lib/constants";
import type { EmailTone, Lead, Offer } from "@/features/b2b-outreach/lib/types";

const RAPIDAPI_HOST = "chatgpt-42.p.rapidapi.com";
const tones: EmailTone[] = ["friendly", "professional", "direct"];

function fallback(lead: Lead, offer: string, tone: EmailTone) {
  const greeting = tone === "friendly" ? "Hi there!" : tone === "direct" ? "Hello," : "Dear Business Owner,";
  const close = tone === "friendly" ? "Best,\n[Your Name]" : "Best regards,\n[Your Name]";
  return {
    subject: `A quick idea for ${lead.business_name}`,
    body: `${greeting}\n\nI came across ${lead.business_name} and wanted to share an idea that may be useful for your work in ${lead.industry}.\n\n${offer}\n\nWould you be open to a brief conversation to see whether this is relevant for your team?\n\n${close}`,
    followUp: `${greeting}\n\nJust following up on my note about ${lead.business_name}. If this is relevant, I would be happy to share more details.\n\n${close}`,
  };
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { leadId?: string; offerId?: string | null; customOffer?: string | null; tone?: EmailTone };
    if (!input.leadId || (!input.offerId && !input.customOffer?.trim())) return NextResponse.json({ error: "A lead and offer are required." }, { status: 400 });
    const tone = tones.includes(input.tone ?? "professional") ? input.tone ?? "professional" : "professional";
    const today = new Date().toISOString().slice(0, 10);
    const { data: usage } = await supabase.from("usage_limits").select("*").eq("user_id", user.id).eq("date", today).maybeSingle();
    const used = usage?.emails_generated ?? 0;
    if (used >= DAILY_EMAIL_LIMIT) return NextResponse.json({ error: "Daily email generation limit reached." }, { status: 429 });
    const { data: lead } = await supabase.from("leads").select("*").eq("id", input.leadId).eq("user_id", user.id).single();
    if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    let offer = input.customOffer?.trim() ?? "";
    if (input.offerId) {
      const { data } = await supabase.from("offers").select("*").eq("id", input.offerId).eq("user_id", user.id).single();
      if (!data) return NextResponse.json({ error: "Offer not found." }, { status: 404 });
      const selected = data as Offer;
      offer = `${selected.name}: ${selected.description}${selected.link ? ` Link: ${selected.link}` : ""}`;
    }
    let result = fallback(lead as Lead, offer, tone);
    const key = process.env.RAPIDAPI_KEY;
    if (key) {
      const prompt = `Write a compliant, personalized B2B outreach email for ${brand.productName}. Business: ${lead.business_name}. Industry: ${lead.industry}. Location: ${lead.location}. Offer: ${offer}. Tone: ${tone}. Return JSON with subject, body, and followUp. Avoid guarantees, spam language, and false claims.`;
      const response = await fetch(`https://${RAPIDAPI_HOST}/gpt4`, {
        method: "POST",
        headers: { "x-rapidapi-key": key, "x-rapidapi-host": RAPIDAPI_HOST, "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }], web_access: false }),
      });
      if (response.ok) {
        const data = (await response.json()) as { result?: string; answer?: string; choices?: { message?: { content?: string } }[] };
        const content = data.result ?? data.answer ?? data.choices?.[0]?.message?.content ?? "";
        try {
          const clean = content.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
          const parsed = JSON.parse(clean) as Partial<typeof result>;
          if (parsed.subject && parsed.body) result = { subject: parsed.subject, body: parsed.body, followUp: parsed.followUp ?? "" };
        } catch {
          // Keep the safe local fallback when the provider returns malformed JSON.
        }
      }
    }
    if (usage) await supabase.from("usage_limits").update({ emails_generated: used + 1 }).eq("id", usage.id);
    else await supabase.from("usage_limits").insert({ user_id: user.id, date: today, leads_allocated: 0, emails_generated: 1, searches_used: 0 });
    await supabase.from("activity_logs").insert({ user_id: user.id, action: "email_generated", description: `Generated an email for ${lead.business_name}`, metadata: { lead_id: input.leadId, tone } });
    return NextResponse.json({ ...result, remainingEmails: DAILY_EMAIL_LIMIT - used - 1 });
  } catch {
    return NextResponse.json({ error: "Could not generate this email." }, { status: 500 });
  }
}
