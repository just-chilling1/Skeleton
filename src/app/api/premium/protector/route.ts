import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET() {
  const blocked = featureApiGuard("protector");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase.from("user_premium_settings").select("*").eq("user_id", user.id).maybeSingle();
  const score = data?.protector_score ?? 72;
  const verified = Boolean(data?.protector_verified ?? user.email_confirmed_at);
  return NextResponse.json({ score, verified });
}

export async function PUT() {
  const blocked = featureApiGuard("protector");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const score = user.email_confirmed_at ? 92 : 72;
  const verified = Boolean(user.email_confirmed_at);
  const { data, error } = await supabase
    .from("user_premium_settings")
    .upsert({ user_id: user.id, protector_score: score, protector_verified: verified, updated_at: new Date().toISOString() })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "Could not update settings." }, { status: 500 });
  return NextResponse.json({ score: data.protector_score, verified: data.protector_verified });
}
