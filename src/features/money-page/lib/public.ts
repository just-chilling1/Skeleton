import { createClient } from "@supabase/supabase-js";

export interface PublicMoneyPage {
  id: string;
  slug: string;
  title: string;
  product_name: string | null;
  sales_page_html: string | null;
  product_url: string | null;
  armed_links: Array<{ url?: string }> | null;
}

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

export async function getPublicMoneyPage(slug: string): Promise<PublicMoneyPage | null> {
  const db = client();
  if (!db) return null;
  const { data } = await db.from("sites").select("id, slug, title, product_name, sales_page_html, product_url, armed_links").eq("slug", slug).eq("status", "live").maybeSingle();
  return (data as PublicMoneyPage | null) ?? null;
}

export async function recordMoneyPageVisit(site: PublicMoneyPage, pinId: string | null, source: string | null) {
  const db = client();
  if (!db) return;
  const { error } = await db.rpc("record_page_visit", { p_site_id: site.id, p_pin_id: pinId || null, p_source: source || null, p_country: null });
  if (error) console.warn("[money-page visit]", error.message);
}

export function publicCtaUrl(site: PublicMoneyPage, requested: string | null): string | null {
  const links = Array.isArray(site.armed_links) ? site.armed_links : [];
  const allowed = links.map((link) => link.url).filter((url): url is string => typeof url === "string");
  if (site.product_url) allowed.push(site.product_url);
  if (requested && allowed.includes(requested)) return requested;
  return allowed[0] ?? null;
}

export async function recordMoneyPageClick(site: PublicMoneyPage, destination: string) {
  const db = client();
  if (!db) return;
  const { error } = await db.rpc("record_affiliate_click", { p_site_id: site.id, p_post_id: null, p_link_url: destination });
  if (error) console.warn("[money-page click]", error.message);
}
