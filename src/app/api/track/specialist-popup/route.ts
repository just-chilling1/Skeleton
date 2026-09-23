import { NextResponse } from "next/server";
import { createApiSupabaseClient } from "@/lib/api-auth";
import { featureApiGuardAny } from "@/lib/feature-api-guard";
import { resolveRequestCountry } from "@/lib/specialist-popup-eligibility";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set([
  "cta_call_click",
  "popup_open",
  "comment_pack_open",
  "comment_pack_click",
  "comment_pack_copy",
]);

export async function POST(request: Request) {
  const blocked = featureApiGuardAny("dopamine", "comment-pack");
  if (blocked) return blocked;

  try {
    const raw = await request.text().catch(() => "");
    let body: { event?: unknown; packSlug?: unknown; targetUrl?: unknown } = {};
    if (raw) {
      try {
        body = JSON.parse(raw) as { event?: unknown };
      } catch {
        body = {};
      }
    }
    const event = typeof body.event === "string" && ALLOWED_EVENTS.has(body.event)
      ? body.event
      : "cta_call_click";

    const supabase = await createApiSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("specialist_popup_events").insert({
      event,
      user_id: user?.id ?? null,
      country: resolveRequestCountry(request),
      user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
      pack_slug: typeof body.packSlug === "string" ? body.packSlug.slice(0, 120) : null,
      target_url: typeof body.targetUrl === "string" ? body.targetUrl.slice(0, 2_000) : null,
    });

    if (error) console.error("specialist popup tracking insert failed:", error.message);
  } catch (error) {
    // Analytics must never block a CTA or navigation.
    console.error("specialist popup tracking error:", error);
  }

  return new NextResponse(null, { status: 204 });
}
