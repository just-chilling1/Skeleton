import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export const dynamic = "force-dynamic";

async function sessionRequest() {
  const blocked = featureApiGuard("extraction-workflow");
  if (blocked) return { response: blocked };
  const result = await getApiUser();
  if (!result.user) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  return { ...result };
}

export async function GET() {
  const result = await sessionRequest();
  if (result.response) return result.response;
  const { supabase, user } = result;
  const { data, error } = await supabase.from("extraction_sessions").select("*").eq("user_id", user!.id).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load extraction session." }, { status: 500 });
  return NextResponse.json({ session: data ?? null });
}

export async function PUT(request: Request) {
  const result = await sessionRequest();
  if (result.response) return result.response;
  const { supabase, user } = result;
  const body = (await request.json()) as Record<string, unknown>;
  const value = (key: string, alternate: string, fallback: unknown) => body[key] ?? body[alternate] ?? fallback;
  const payload = {
    user_id: user!.id,
    connected: Boolean(value("connected", "connected", false)),
    scanned: Boolean(value("scanned", "scanned", false)),
    extracted: Boolean(value("extracted", "extracted", false)),
    opportunities: typeof value("opportunities", "commissions_found", 0) === "number" ? value("opportunities", "commissions_found", 0) : 0,
    commissions_found: typeof value("commissionsFound", "commissions_found", 0) === "number" ? value("commissionsFound", "commissions_found", 0) : 0,
    balance: typeof value("balance", "balance", 0) === "number" ? value("balance", "balance", 0) : 0,
    scan_status: typeof body.scanStatus === "string" ? body.scanStatus : "ready",
    step: body.extracted ? 3 : body.scanned ? 2 : body.connected ? 1 : 0,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("extraction_sessions").upsert(payload, { onConflict: "user_id" }).select().single();
  if (error) return NextResponse.json({ error: "Could not save extraction session." }, { status: 500 });
  return NextResponse.json({ session: data });
}

export async function DELETE() {
  const result = await sessionRequest();
  if (result.response) return result.response;
  await result.supabase.from("extraction_sessions").delete().eq("user_id", result.user!.id);
  return NextResponse.json({ ok: true });
}

