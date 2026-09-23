import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { publicCtaUrl, recordMoneyPageClick, type PublicMoneyPage } from "@/features/money-page/lib/public";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const siteId = query.get("siteId");
  if (!siteId) return NextResponse.json({ error: "siteId is required." }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.from("sites").select("id, slug, title, product_name, sales_page_html, product_url, armed_links").eq("id", siteId).eq("status", "live").maybeSingle();
  if (!data) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const site = data as PublicMoneyPage;
  const destination = publicCtaUrl(site, query.get("url"));
  if (!destination) return NextResponse.json({ error: "Destination not available." }, { status: 404 });
  await recordMoneyPageClick(site, destination);
  return NextResponse.redirect(destination);
}
