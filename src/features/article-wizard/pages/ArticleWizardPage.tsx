"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Lightbulb, Save, Sparkles } from "lucide-react";
import { brand } from "@/config/brand.config";
import type { GeneratedArticle } from "@/features/article-wizard/lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

const inputClass = "input-base w-full";

export default function ArticleWizardPage() {
  const [niche, setNiche] = useState("");
  const [topic, setTopic] = useState("");
  const [link, setLink] = useState("");
  const [linkInfo, setLinkInfo] = useState("");
  const [productInfo, setProductInfo] = useState<{ title?: string; description?: string; h1?: string; bodySnippet?: string; price?: string } | null>(null);
  const [tone, setTone] = useState("conversational");
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [article, setArticle] = useState<GeneratedArticle | null>(null);
  const [articleId, setArticleId] = useState("");
  const [content, setContent] = useState("");
  const [niches, setNiches] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function post<T>(url: string, body: unknown): Promise<T> {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await response.json()) as T & { error?: string };
    if (!response.ok) throw new Error(data.error ?? "Request failed.");
    return data;
  }

  async function suggestNiches() {
    setBusy("niches"); setError("");
    try { setNiches((await post<{ niches: string[] }>("/api/suggest-niches", { seed: niche })).niches); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not suggest niches."); }
    finally { setBusy(""); }
  }

  async function suggestHeadlines() {
    if (!niche.trim()) { setError("Enter a niche first."); return; }
    setBusy("headlines"); setError("");
    try { setHeadlines((await post<{ headlines: string[] }>("/api/suggest-headlines", { niche, topic, previousHeadlines: headlines })).headlines); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not suggest headlines."); }
    finally { setBusy(""); }
  }

  async function inspectLink() {
    if (!link.trim()) return;
    setBusy("link"); setError("");
    try {
      const result = await post<{ productInfo?: { title?: string; description?: string; h1?: string; bodySnippet?: string; price?: string } }>("/api/scrape-link", { url: link });
      setProductInfo(result.productInfo ?? null);
      setLinkInfo([result.productInfo?.title, result.productInfo?.description].filter(Boolean).join(" — "));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not inspect URL."); }
    finally { setBusy(""); }
  }

  async function generate() {
    if (!niche.trim() || !topic.trim()) { setError("Choose a niche and headline first."); return; }
    setBusy("article"); setError("");
    try {
      const result = await post<GeneratedArticle>("/api/generate", { niche, topic, affiliateLink: link, productInfo, tone, length: "long" });
      setArticle(result); setContent(result.fullContent);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not generate article."); }
    finally { setBusy(""); }
  }

  async function save() {
    if (!article || !content.trim()) return;
    setBusy("save"); setError("");
    try {
      const result = await post<{ article: { id: string } }>("/api/articles", {
        title: topic, content, niche, affiliate_link: link, tone, length: "long",
        platform: ["linkedin"], hook: article.hook, cta: article.cta,
      });
      setArticleId(result.article.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save article."); }
    finally { setBusy(""); }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Article wizard</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Turn a niche into a publish-ready article</h1>
        <p className="mt-3 subtitle">Build the brief, choose a headline, then edit the generated HTML before saving.</p>
      </header>

      <section className="card-base space-y-5">
        <div className="flex items-center gap-3"><span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-accent">1</span><h2 className="text-xl">Set the brief</h2></div>
        <label className="block text-sm text-text-secondary">Niche<input className={`${inputClass} mt-2`} value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="e.g. sustainable home upgrades" /></label>
        <button type="button" onClick={suggestNiches} disabled={busy !== ""} className="btn-secondary w-fit text-sm"><Lightbulb size={16} />{busy === "niches" ? "Finding niches…" : "Suggest niches"}</button>
        {niches.length > 0 ? <div className="flex flex-wrap gap-2">{niches.map((item) => <button type="button" key={item} onClick={() => setNiche(item)} className="rounded-full border border-border-dim px-3 py-1.5 text-xs text-text-secondary hover:border-accent hover:text-accent">{item}</button>)}</div> : null}
        <label className="block text-sm text-text-secondary">Promotional URL <span className="text-text-muted">(optional)</span><input className={`${inputClass} mt-2`} type="url" value={link} onChange={(e) => { setLink(e.target.value); setLinkInfo(""); setProductInfo(null); }} placeholder="https://your-site.example/offer" /></label>
        {link ? <button type="button" onClick={inspectLink} disabled={busy !== ""} className="btn-ghost w-fit text-sm">{busy === "link" ? "Inspecting URL…" : "Inspect product page"}</button> : null}
        {linkInfo ? <p className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm text-text-secondary">{linkInfo}</p> : null}
      </section>

      <section className="card-base space-y-5">
        <div className="flex items-center gap-3"><span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-accent">2</span><h2 className="text-xl">Choose the angle</h2></div>
        <label className="block text-sm text-text-secondary">Working headline<input className={`${inputClass} mt-2`} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What should the reader learn?" /></label>
        <button type="button" onClick={suggestHeadlines} disabled={busy !== ""} className="btn-secondary w-fit text-sm"><Sparkles size={16} />{busy === "headlines" ? "Generating…" : "Suggest 5 headlines"}</button>
        {headlines.length > 0 ? <div className="space-y-2">{headlines.map((headline) => <button type="button" key={headline} onClick={() => setTopic(headline)} className={`w-full rounded-lg border p-3 text-left text-sm ${topic === headline ? "border-accent bg-brand-tint text-accent" : "border-border-dim text-text-secondary hover:border-accent/50"}`}>{headline}</button>)}</div> : null}
        <label className="block text-sm text-text-secondary">Tone<select className={`${inputClass} mt-2`} value={tone} onChange={(e) => setTone(e.target.value)}><option value="authoritative">Authoritative</option><option value="conversational">Conversational</option><option value="bold">Bold</option></select></label>
        <button type="button" onClick={generate} disabled={busy !== ""} className="btn-primary w-fit"><Sparkles size={17} />{busy === "article" ? "Generating article…" : "Generate article"}</button>
        <GenerationProgress
          active={busy === "article" || busy === "headlines" || busy === "niches"}
          label={
            busy === "niches"
              ? "Finding niche ideas..."
              : busy === "headlines"
                ? "Generating headlines..."
                : "Generating your article..."
          }
        />
      </section>

      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {article ? <section className="card-base space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-accent">3 · Editor</p><h2 className="mt-1 text-xl">{topic}</h2></div><span className="text-xs text-text-muted">{brand.productName}</span></div>
        <textarea className={`${inputClass} min-h-[28rem] font-mono text-sm leading-relaxed`} value={content} onChange={(e) => setContent(e.target.value)} aria-label="Article HTML content" />
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={save} disabled={busy !== "" || !!articleId} className="btn-primary"><Save size={17} />{articleId ? "Saved" : busy === "save" ? "Saving…" : "Save draft"}</button>
          {articleId ? <Link href={`/images?articleId=${articleId}`} className="btn-secondary">Add images <ArrowRight size={16} /></Link> : null}
          {articleId ? <span className="inline-flex items-center gap-1 text-sm text-emerald-400"><Check size={16} />Draft saved</span> : null}
        </div>
      </section> : null}
    </div>
  );
}
