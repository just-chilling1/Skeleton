import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function schemaMissing(error: { code?: string; message?: string } | null) {
  return error?.code === "42P01" || error?.message?.includes("launchpad_progress");
}

export async function GET() {
  const blocked = featureApiGuard("launchpad");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase.from("launchpad_progress").select("completed_steps, updated_at").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ error: schemaMissing(error) ? "Run the launchpad migration first." : "Could not load launch progress." }, { status: schemaMissing(error) ? 503 : 500 });
  return NextResponse.json({ completedSteps: Array.isArray(data?.completed_steps) ? data.completed_steps : [] });
}

export async function PUT(request: Request) {
  const blocked = featureApiGuard("launchpad");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const input = (await request.json().catch(() => ({}))) as { completedSteps?: unknown };
  const completedSteps = Array.isArray(input.completedSteps)
    ? [...new Set(input.completedSteps.filter((step): step is string => typeof step === "string").slice(0, 20))]
    : null;
  if (!completedSteps) return NextResponse.json({ error: "completedSteps must be an array." }, { status: 400 });
  const { data, error } = await supabase.from("launchpad_progress").upsert({
    user_id: user.id,
    completed_steps: completedSteps,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" }).select("completed_steps").single();
  if (error || !data) return NextResponse.json({ error: schemaMissing(error) ? "Run the launchpad migration first." : "Could not save launch progress." }, { status: schemaMissing(error) ? 503 : 500 });
  return NextResponse.json({ completedSteps: data.completed_steps });
}
