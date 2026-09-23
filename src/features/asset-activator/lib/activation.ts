import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidAffiliateUrl, normalizeAffiliateUrl } from "@/features/blog-builder/lib/affiliate-url";
import { createMoneyPageAsset } from "@/features/money-page/lib/generate";

function isProductUrl(value: string): boolean {
  return isValidAffiliateUrl(value);
}

export async function activateAsset(params: {
  supabase: SupabaseClient;
  userId: string;
  productUrl?: unknown;
  productName?: unknown;
  affiliateUrl?: unknown;
}) {
  const productUrlRaw = typeof params.productUrl === "string" ? params.productUrl.trim() : "";
  const productName = typeof params.productName === "string" ? params.productName.trim().slice(0, 180) : "";
  let affiliateUrl = typeof params.affiliateUrl === "string" ? params.affiliateUrl.trim() : "";
  if (!productUrlRaw && !productName) throw new Error("Enter a product name or a valid product URL.");
  if (productUrlRaw && !isProductUrl(productUrlRaw)) throw new Error("Product URL must use http or https.");
  if (affiliateUrl && !isProductUrl(affiliateUrl)) throw new Error("Affiliate URL must use http or https.");

  if (!affiliateUrl) {
    const { data } = await params.supabase.from("link_vault").select("links").eq("user_id", params.userId).maybeSingle();
    const firstLink = Array.isArray(data?.links) ? data.links.find((link) => link && typeof link.url === "string") : null;
    if (firstLink && typeof firstLink.url === "string") affiliateUrl = firstLink.url;
  }

  const result = await createMoneyPageAsset({
    supabase: params.supabase,
    userId: params.userId,
    productName,
    productUrl: productUrlRaw ? normalizeAffiliateUrl(productUrlRaw) : undefined,
    affiliateUrl: affiliateUrl ? normalizeAffiliateUrl(affiliateUrl) : undefined,
  });
  return result;
}
