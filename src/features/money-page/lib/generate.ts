import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeAffiliateUrl } from "@/features/blog-builder/lib/affiliate-url";
import type { ArmedLink } from "@/features/blog-builder/types";
import { buildMoneyPageHtml } from "./html";
import type { MoneyPageCopy, MoneyPageTheme } from "./types";

const DEFAULT_THEME: MoneyPageTheme = "default";

function labelFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host.split(".")[0]?.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Offer";
  } catch {
    return "Offer";
  }
}

export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}

export function fallbackMoneyPageCopy(productName: string, description = ""): MoneyPageCopy {
  const name = productName.trim() || "This offer";
  const summary = description.trim() || `${name} is an option to consider when you are comparing products in this category.`;
  return {
    headline: `${name}: a clear buyer's overview`,
    subheadline: `Review the details, trade-offs, and next steps before you decide.`,
    productIntro: summary,
    overview: `This page gives you a straightforward way to understand ${name}, what it is designed to do, and which details are worth checking on the official page.`,
    benefits: [
      { title: "Easy to scan", description: "Key details are organized so you can compare the offer quickly." },
      { title: "Practical context", description: "The page focuses on fit and expectations rather than pressure." },
      { title: "Clear next step", description: "Open the official offer when you are ready to verify current details." },
      { title: "Balanced view", description: "Strengths and limitations are shown together." },
    ],
    whoFor: ["People comparing options", "First-time buyers", "Readers who want plain-language context"],
    features: ["Offer overview", "Buyer considerations", "Pros and cons", "Frequently asked questions"],
    pros: ["Simple to review", "Clear official destination", "Useful starting point for comparison"],
    cons: ["Details and pricing can change", "The official page has the final terms", "Not every option fits every buyer"],
    review: `${name} is best evaluated against your own needs and the current official terms.\n\nUse this overview as a starting point, then confirm the details before purchasing.`,
    faqs: [
      { question: "What is this page?", answer: `A buyer-focused overview of ${name}.` },
      { question: "Where do I purchase?", answer: "Use the button on this page to review the official offer." },
      { question: "Can details change?", answer: "Yes. Confirm current pricing, inclusions, and terms on the official page." },
    ],
    finalRecommendation: `If ${name} fits what you are looking for, review the official offer and decide based on the current terms.`,
    ctaLabel: "View official offer",
  };
}

export async function createMoneyPageAsset(params: {
  supabase: SupabaseClient;
  userId: string;
  productName?: string;
  productUrl?: string;
  affiliateUrl?: string;
  description?: string;
}) {
  const productUrl = params.productUrl?.trim() ? normalizeAffiliateUrl(params.productUrl) : "";
  const affiliateUrl = params.affiliateUrl?.trim() ? normalizeAffiliateUrl(params.affiliateUrl) : "";
  const productName = params.productName?.trim() || labelFromUrl(productUrl || affiliateUrl);
  const copy = fallbackMoneyPageCopy(productName, params.description);
  const base = slugify(productName) || "money-page";
  const { data: existing } = await params.supabase.from("sites").select("slug").eq("user_id", params.userId).like("slug", `${base}%`);
  const taken = new Set((existing ?? []).map((row) => String(row.slug)));
  let slug = base;
  let suffix = 2;
  while (taken.has(slug)) slug = `${base}-${suffix++}`;
  const ctaUrl = affiliateUrl || productUrl;
  const armedLinks: ArmedLink[] = ctaUrl ? [{ label: productName, url: ctaUrl, network: "affiliate" }] : [];
  const { data: site, error } = await params.supabase
    .from("sites")
    .insert({
      user_id: params.userId,
      hobby: productName,
      territory: productName,
      title: copy.headline,
      tagline: copy.subheadline,
      slug,
      theme: "editorial",
      theme_config: { moneyTheme: DEFAULT_THEME },
      armed_links: armedLinks,
      status: "draft",
      site_type: "product",
      product_name: productName,
      product_url: productUrl || null,
      asset_source: "activator",
      sales_page_json: copy,
      sales_page_html: "",
    })
    .select("*")
    .single();
  if (error || !site) throw new Error(error?.message || "Could not create asset.");
  const html = buildMoneyPageHtml({ siteId: site.id, productName, copy, ctaUrl, theme: DEFAULT_THEME });
  const { data: updated, error: updateError } = await params.supabase
    .from("sites")
    .update({ sales_page_html: html })
    .eq("id", site.id)
    .eq("user_id", params.userId)
    .select("*")
    .single();
  if (updateError || !updated) throw new Error(updateError?.message || "Could not save the page.");
  return { site: updated, copy };
}

export function themeFromSite(site: { theme_config?: unknown }): MoneyPageTheme {
  const config = site.theme_config;
  if (config && typeof config === "object" && "moneyTheme" in config) {
    const theme = (config as { moneyTheme?: unknown }).moneyTheme;
    if (theme === "soft" || theme === "contrast") return theme;
  }
  return DEFAULT_THEME;
}
