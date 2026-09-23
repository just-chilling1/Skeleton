import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET() {
  const blocked = featureApiGuard("premium-accelerator");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.from("premium_templates").select("*").eq("seeded", true).order("id");
  if (error) return NextResponse.json({ error: "Could not load templates." }, { status: 500 });
  return NextResponse.json({ templates: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("premium-accelerator");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { templateId?: unknown; affiliateLink?: unknown };
    const templateId = Number(body.templateId);
    const affiliateLink = typeof body.affiliateLink === "string" ? body.affiliateLink.trim() : "";
    if (!Number.isFinite(templateId) || !affiliateLink) {
      return NextResponse.json({ error: "Template and affiliate link are required." }, { status: 400 });
    }

    const siteUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/review/accelerator-${templateId}`;
    const { data, error } = await supabase
      .from("premium_clones")
      .insert({ user_id: user.id, template_id: templateId, affiliate_link: affiliateLink, site_url: siteUrl })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: "Could not clone template." }, { status: 500 });
    return NextResponse.json({ clone: data, siteUrl }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
