import { brand } from "@/config/brand.config";
import type { MoneyPageCopy, MoneyPageTheme } from "./types";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function paragraphs(value: string): string {
  return value.split(/\n{2,}/).filter(Boolean).map((part) => `<p>${escapeHtml(part.trim())}</p>`).join("");
}

function list(items: string[]): string {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

export function buildMoneyPageHtml(params: {
  siteId: string;
  productName: string;
  copy: MoneyPageCopy;
  ctaUrl: string;
  theme?: MoneyPageTheme;
}): string {
  const { copy, productName, siteId, ctaUrl } = params;
  const theme = params.theme ?? "default";
  const cta = ctaUrl
    ? `<a class="cta" href="/api/track/click?siteId=${encodeURIComponent(siteId)}&url=${encodeURIComponent(ctaUrl)}" rel="nofollow sponsored">${escapeHtml(copy.ctaLabel)}</a>`
    : "";
  const hero = copy.heroImage ? `<img class="hero-image" src="${escapeHtml(copy.heroImage)}" alt="${escapeHtml(productName)}" />` : "";
  const benefits = copy.benefits.map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`).join("");
  const faqs = copy.faqs.map((item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(copy.headline)}</title><style>
:root{--primary:${brand.colors.primary};--secondary:${brand.colors.secondary};--page:${brand.colors.page};--panel:${brand.colors.panel};--text:${brand.colors.text ?? "#f8fafc"};--muted:${brand.colors.textSecondary ?? "#94a3b8"}}
*{box-sizing:border-box}body{margin:0;background:${theme === "soft" ? "#f8fafc" : "var(--page)"};color:${theme === "soft" ? "#111827" : "var(--text)"};font:16px/1.65 system-ui,sans-serif}.wrap{max-width:820px;margin:auto;padding:28px 20px 72px}.hero,article,details,.cta-panel{border:1px solid ${theme === "soft" ? "#e5e7eb" : "#2b2b31"};border-radius:18px;background:${theme === "soft" ? "#fff" : "var(--panel)"};padding:24px}.hero{background:linear-gradient(145deg,${theme === "contrast" ? "rgba(99,102,241,.22)" : "rgba(234,179,8,.12)"},transparent)}h1,h2,h3{line-height:1.2}h1{font-size:clamp(2rem,6vw,3.5rem);margin:12px 0}.eyebrow{color:var(--primary);font-size:12px;text-transform:uppercase;letter-spacing:.15em;font-weight:700}.sub{color:var(--muted);font-size:1.12rem}.hero-image{display:block;width:100%;max-height:380px;object-fit:cover;border-radius:12px;margin:20px 0}.cta{display:inline-flex;background:var(--primary);color:${brand.colors.textOnAccent ?? "#000"};padding:13px 20px;border-radius:999px;text-decoration:none;font-weight:700}.section{margin:40px 0}.prose p,article p,details p{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}ul{padding-left:22px;color:var(--muted)}li{margin:8px 0}details{margin:10px 0;padding:0}summary{cursor:pointer;padding:16px;font-weight:700}details p{padding:0 16px 16px;margin:0}.cta-panel{background:linear-gradient(145deg,var(--secondary),var(--panel))}.cta-panel p{color:var(--text)}footer{margin-top:36px;color:var(--muted);font-size:13px}@media(max-width:560px){.wrap{padding:16px 12px 56px}.hero,article,.cta-panel{padding:18px}}
</style></head><body><main class="wrap"><header class="hero"><span class="eyebrow">${escapeHtml(brand.productName)}</span><h1>${escapeHtml(copy.headline)}</h1><p class="sub">${escapeHtml(copy.subheadline)}</p>${hero}${cta}</header>
<section class="section"><h2>Overview</h2><div class="prose">${paragraphs(copy.productIntro)}${paragraphs(copy.overview)}</div></section>
<section class="section"><h2>What to know</h2><div class="grid">${benefits}</div></section>
<section class="section"><h2>Who it may suit</h2>${list(copy.whoFor)}</section>
<section class="section"><h2>Key details</h2>${list(copy.features)}</section>
<section class="section"><h2>Pros and cons</h2><div class="grid"><article><h3>Potential strengths</h3>${list(copy.pros)}</article><article><h3>Things to consider</h3>${list(copy.cons)}</article></div></section>
<section class="section"><h2>Review</h2><div class="prose">${paragraphs(copy.review)}</div></section>
<section class="section"><h2>Questions</h2>${faqs}</section>
<section class="cta-panel"><h2>${escapeHtml(copy.finalRecommendation)}</h2>${cta}</section>
<footer>${escapeHtml(brand.productName)} may earn a commission if you purchase through a link on this page. Review official terms before buying.</footer></main></body></html>`;
}
