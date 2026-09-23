import { NextResponse } from "next/server";
import { buildResultsActivity } from "@/features/results/lib/activity";
import { isSchemaMissing } from "@/features/traffic-pins/lib/pins";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const blocked = featureApiGuard("results");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: sites, error: sitesError } = await supabase.from("sites").select("id, title, product_name, slug, status, created_at").eq("user_id", user.id).eq("asset_source", "activator").order("created_at", { ascending: false });
  if (sitesError) return NextResponse.json({ error: sitesError.message }, { status: 500 });
  const list = sites ?? [];
  const ids = list.map((site) => site.id);
  if (!ids.length) return NextResponse.json({ moneyPagesLive: 0, trafficAssetsCreated: 0, visitorsGenerated: 0, affiliateClicks: 0, assets: [], activity: [] });
  const [pinsQuery, visitsQuery, clicksQuery] = await Promise.all([
    supabase.from("site_pins").select("id, site_id, batch_id, created_at").eq("user_id", user.id).in("site_id", ids),
    supabase.from("page_visits").select("id, site_id, source, created_at").in("site_id", ids).order("created_at", { ascending: false }).limit(100),
    supabase.from("affiliate_clicks").select("id, site_id, created_at").in("site_id", ids).order("created_at", { ascending: false }).limit(100),
  ]);
  const errors = [pinsQuery.error, visitsQuery.error, clicksQuery.error].filter(Boolean);
  const warning = errors.length && errors.some((error) => isSchemaMissing(error)) ? "Metrics tables are not available yet. Apply the asset traffic migration to record visits and clicks." : errors.map((error) => error?.message).filter(Boolean).join(" · ");
  const counts = await Promise.all(list.map(async (site) => {
    const [visits, clicks, pins] = await Promise.all([
      supabase.from("page_visits").select("*", { count: "exact", head: true }).eq("site_id", site.id),
      supabase.from("affiliate_clicks").select("*", { count: "exact", head: true }).eq("site_id", site.id),
      supabase.from("site_pins").select("*", { count: "exact", head: true }).eq("site_id", site.id).eq("user_id", user.id),
    ]);
    return { id: site.id, visits: visits.count ?? 0, clicks: clicks.count ?? 0, pins: pins.count ?? 0 };
  }));
  const countById = new Map(counts.map((count) => [count.id, count]));
  const assets = list.map((site) => {
    const count = countById.get(site.id) ?? { visits: 0, clicks: 0, pins: 0 };
    return { id: site.id, product: site.product_name || site.title, status: site.status === "live" ? "Live" : "Draft", traffic: count.visits, affiliateClicks: count.clicks, pins: count.pins, ctr: count.visits ? (count.clicks / count.visits) * 100 : 0 };
  });
  return NextResponse.json({
    moneyPagesLive: list.filter((site) => site.status === "live").length,
    trafficAssetsCreated: counts.reduce((total, count) => total + count.pins, 0),
    visitorsGenerated: counts.reduce((total, count) => total + count.visits, 0),
    affiliateClicks: counts.reduce((total, count) => total + count.clicks, 0),
    assets,
    activity: buildResultsActivity({ sites: list, visits: visitsQuery.data ?? [], clicks: clicksQuery.data ?? [], pins: pinsQuery.data ?? [] }),
    ...(warning ? { warning } : {}),
  });
}
