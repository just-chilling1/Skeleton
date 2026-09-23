import { NextResponse } from "next/server";
import { brand } from "@/config/brand.config";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET(_request: Request, context: { params: Promise<{ pinId: string }> }) {
  const blocked = featureApiGuard("traffic-pins");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("site_pins").select("headline, title").eq("id", (await context.params).pinId).eq("user_id", user.id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Pin not found." }, { status: 404 });
  const text = escapeXml(String(data.headline || data.title || "Product overview"));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500"><rect width="1000" height="1500" fill="${escapeXml(brand.colors.page)}"/><rect x="55" y="55" width="890" height="1390" rx="36" fill="${escapeXml(brand.colors.panel)}" stroke="${escapeXml(brand.colors.border ?? "#333")}" stroke-width="3"/><circle cx="150" cy="180" r="52" fill="${escapeXml(brand.colors.primary)}"/><text x="150" y="195" text-anchor="middle" font-family="Arial" font-size="46" font-weight="700" fill="${escapeXml(brand.colors.textOnAccent ?? "#000")}">✓</text><text x="100" y="530" font-family="Arial" font-size="34" fill="${escapeXml(brand.colors.textSecondary ?? "#94a3b8")}">${escapeXml(brand.productName)}</text><text x="100" y="680" font-family="Arial" font-size="72" font-weight="700" fill="${escapeXml(brand.colors.text ?? "#fff")}">${text}</text><text x="100" y="1320" font-family="Arial" font-size="30" fill="${escapeXml(brand.colors.textSecondary ?? "#94a3b8")}">Review the details before you decide.</text></svg>`;
  return new NextResponse(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Content-Disposition": "attachment; filename=traffic-pin.svg", "Cache-Control": "private, max-age=300" } });
}
