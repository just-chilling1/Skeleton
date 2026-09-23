import { NextResponse } from "next/server";
import { buildMoneyPageHtml } from "@/features/money-page/lib/html";
import { fallbackMoneyPageCopy, themeFromSite } from "@/features/money-page/lib/generate";
import { isMoneyPageCopy, isMoneyPageTheme } from "@/features/money-page/lib/types";
import { isValidAffiliateUrl, normalizeAffiliateUrl } from "@/features/blog-builder/lib/affiliate-url";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

async function ownedSite(supabase: Awaited<ReturnType<typeof getApiUser>>["supabase"], userId: string, id: string) {
  const { data } = await supabase.from("sites").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
  return data;
}

export async function GET(_request: Request, context: { params: Promise<{ assetId: string }> }) {
  const blocked = featureApiGuard("money-page");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const site = await ownedSite(supabase, user.id, (await context.params).assetId);
  return site ? NextResponse.json({ site, theme: themeFromSite(site) }) : NextResponse.json({ error: "Asset not found." }, { status: 404 });
}

export async function PATCH(request: Request, context: { params: Promise<{ assetId: string }> }) {
  const blocked = featureApiGuard("money-page");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const site = await ownedSite(supabase, user.id, (await context.params).assetId);
  if (!site) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const copy = isMoneyPageCopy(body.copy) ? body.copy : isMoneyPageCopy(site.sales_page_json) ? site.sales_page_json : null;
  if (!copy) return NextResponse.json({ error: "Valid page copy is required." }, { status: 400 });
  const theme = isMoneyPageTheme(body.theme) ? body.theme : themeFromSite(site);
  let armedLinks = Array.isArray(site.armed_links) ? site.armed_links : [];
  if (typeof body.affiliateUrl === "string" && body.affiliateUrl.trim()) {
    if (!isValidAffiliateUrl(body.affiliateUrl)) return NextResponse.json({ error: "Affiliate URL must use http or https." }, { status: 400 });
    armedLinks = [{ label: String(site.product_name || site.title), url: normalizeAffiliateUrl(body.affiliateUrl), network: "affiliate" }];
  }
  const ctaUrl = armedLinks[0] && typeof armedLinks[0].url === "string" ? armedLinks[0].url : String(site.product_url || "");
  const html = buildMoneyPageHtml({ siteId: site.id, productName: String(site.product_name || site.title), copy, ctaUrl, theme });
  const { data, error } = await supabase.from("sites").update({ sales_page_json: copy, sales_page_html: html, armed_links: armedLinks, theme_config: { ...(site.theme_config && typeof site.theme_config === "object" ? site.theme_config : {}), moneyTheme: theme }, title: copy.headline, tagline: copy.subheadline }).eq("id", site.id).eq("user_id", user.id).select("*").single();
  return error || !data ? NextResponse.json({ error: error?.message || "Could not save asset." }, { status: 500 }) : NextResponse.json({ site: data, theme });
}

export async function POST(request: Request, context: { params: Promise<{ assetId: string }> }) {
  const blocked = featureApiGuard("money-page");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const site = await ownedSite(supabase, user.id, (await context.params).assetId);
  if (!site) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  if (body.action === "publish") {
    const { data, error } = await supabase.from("sites").update({ status: "live" }).eq("id", site.id).eq("user_id", user.id).select("*").single();
    return error || !data ? NextResponse.json({ error: error?.message || "Could not publish." }, { status: 500 }) : NextResponse.json({ site: data, published: true });
  }
  const copy = fallbackMoneyPageCopy(String(site.product_name || site.title), String(site.tagline || ""));
  const theme = themeFromSite(site);
  const ctaUrl = Array.isArray(site.armed_links) && site.armed_links[0]?.url ? site.armed_links[0].url : String(site.product_url || "");
  const html = buildMoneyPageHtml({ siteId: site.id, productName: String(site.product_name || site.title), copy, ctaUrl, theme });
  const { data, error } = await supabase.from("sites").update({ sales_page_json: copy, sales_page_html: html, title: copy.headline, tagline: copy.subheadline }).eq("id", site.id).eq("user_id", user.id).select("*").single();
  return error || !data ? NextResponse.json({ error: error?.message || "Could not regenerate." }, { status: 500 }) : NextResponse.json({ site: data, regenerated: true });
}
