"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Download, FileText, Loader2, Sparkles, Upload } from "lucide-react";
import type { Article, SeoMeta, Snippet } from "@/features/article-wizard/lib/types";

function safeHtml(value: string) {
  return value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, "");
}

export default function ArticlePublishPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [article, setArticle] = useState<Article | null>(null);
  const [meta, setMeta] = useState<SeoMeta>({ metaTitle: "", metaDescription: "", keywords: [] });
  const [tags, setTags] = useState<{ tag: string; reason: string }[]>([]);
  const [tagPlatform, setTagPlatform] = useState("linkedin");
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetch("/api/articles"), fetch("/api/snippets")]).then(async ([articlesResponse, snippetsResponse]) => {
      const articleData = (await articlesResponse.json()) as { articles?: Article[] };
      const snippetData = (await snippetsResponse.json()) as { snippets?: Snippet[] };
      const list = articleData.articles ?? [];
      setArticles(list); setSnippets(snippetData.snippets ?? []);
      const id = new URLSearchParams(window.location.search).get("articleId");
      const initial = list.find((item) => item.id === id) ?? list[0];
      if (initial) {
        setArticle(initial);
        setMeta(initial.seo_meta ?? { metaTitle: initial.title, metaDescription: "", keywords: [] });
        setTagPlatform(initial.platform?.[0] ?? "linkedin");
      }
    }).catch(() => setError("Could not load publishing data."));
  }, []);

  async function seo() {
    if (!article) return;
    setBusy("seo"); setError("");
    try { const response = await fetch("/api/seo-meta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: article.title, content: article.content }) }); const data = (await response.json()) as SeoMeta & { error?: string }; if (!response.ok) throw new Error(data.error ?? "SEO generation failed."); setMeta(data); }
    catch (e) { setError(e instanceof Error ? e.message : "SEO generation failed."); } finally { setBusy(""); }
  }

  async function save(update: Record<string, unknown>) {
    if (!article) return;
    setBusy("save"); setError("");
    try { const response = await fetch(`/api/articles?id=${article.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(update) }); const data = (await response.json()) as { article?: Article; error?: string }; if (!response.ok || !data.article) throw new Error(data.error ?? "Could not save article."); setArticle(data.article); setArticles((current) => current.map((item) => item.id === data.article!.id ? data.article! : item)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save article."); } finally { setBusy(""); }
  }

  async function exportArticle() {
    if (!article) return;
    setBusy("export"); setError("");
    try { const response = await fetch("/api/articles/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: article.id }) }); const data = (await response.json()) as { html?: string; filename?: string; error?: string }; if (!response.ok || !data.html) throw new Error(data.error ?? "Could not export article."); const blob = new Blob([data.html], { type: "text/html" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = data.filename ?? "article.html"; anchor.click(); URL.revokeObjectURL(url); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not export article."); } finally { setBusy(""); }
  }

  async function suggestTags() {
    if (!article) return;
    setBusy("tags"); setError("");
    try {
      const response = await fetch("/api/suggest-tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: tagPlatform, articleTitle: article.title, articleContent: article.content, niche: article.niche }),
      });
      const data = (await response.json()) as { tags?: { tag: string; reason: string }[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Tag suggestions failed.");
      setTags(data.tags ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Tag suggestions failed."); }
    finally { setBusy(""); }
  }

  async function copy(value: string, key: string) { await navigator.clipboard.writeText(value); setCopied(key); window.setTimeout(() => setCopied(""), 1500); }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header><p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Article publish</p><h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Polish, preview, and publish</h1><p className="mt-3 subtitle">SEO metadata and export tools keep publishing manual and under your control.</p></header>
      <section className="card-base"><label className="block text-sm text-text-secondary">Article<select className="input-base mt-2 w-full" value={article?.id ?? ""} onChange={(e) => { const next = articles.find((item) => item.id === e.target.value) ?? null; setArticle(next); if (next) setMeta(next.seo_meta ?? { metaTitle: next.title, metaDescription: "", keywords: [] }); }}><option value="">Select an article</option>{articles.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.status}</option>)}</select></label>{!articles.length ? <p className="mt-4 text-sm text-text-muted">Create and save an article before publishing.</p> : null}</section>
      {article ? <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]"><section className="card-base"><div className="flex items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-accent">Preview</p><h2 className="mt-2 text-2xl">{article.title}</h2></div><span className="rounded-full border border-border-dim px-3 py-1 text-xs text-text-muted">{article.status}</span></div><div className="prose prose-invert mt-6 max-w-none leading-relaxed" dangerouslySetInnerHTML={{ __html: safeHtml(article.content) }} /><div className="mt-8 flex flex-wrap gap-3 border-t border-border-dim pt-5"><button type="button" className="btn-secondary" onClick={() => copy(article.content, "content")}><Copy size={16} />{copied === "content" ? "Copied" : "Copy HTML"}</button><button type="button" className="btn-secondary" onClick={exportArticle} disabled={busy !== ""}><Download size={16} />{busy === "export" ? "Exporting…" : "Export HTML"}</button><button type="button" className="btn-primary" onClick={() => save({ status: "published", seo_meta: meta })} disabled={busy !== ""}><Upload size={16} />{busy === "save" ? "Saving…" : "Mark published"}</button></div></section><aside className="flex flex-col gap-6"><section className="card-base space-y-4"><h2 className="flex items-center gap-2 text-lg"><Sparkles size={18} className="text-accent" />SEO metadata</h2><label className="block text-sm text-text-secondary">Meta title<input className="input-base mt-2 w-full" value={meta.metaTitle} onChange={(e) => setMeta({ ...meta, metaTitle: e.target.value })} /></label><label className="block text-sm text-text-secondary">Meta description<textarea className="input-base mt-2 min-h-24 w-full" value={meta.metaDescription} onChange={(e) => setMeta({ ...meta, metaDescription: e.target.value })} /></label><button type="button" className="btn-secondary w-full text-sm" onClick={seo} disabled={busy !== ""}><Sparkles size={15} />{busy === "seo" ? "Generating…" : "Generate metadata"}</button><button type="button" className="btn-primary w-full text-sm" onClick={() => save({ seo_meta: meta })} disabled={busy !== ""}><Check size={15} />Save SEO</button></section><section className="card-base space-y-4"><div className="flex items-center justify-between gap-2"><h2 className="text-lg">Tags</h2><select className="input-base w-auto text-xs" value={tagPlatform} onChange={(e) => setTagPlatform(e.target.value)}><option value="linkedin">LinkedIn</option><option value="medium">Medium</option><option value="quora">Quora</option><option value="reddit">Reddit</option><option value="twitter">X</option></select></div><button type="button" className="btn-secondary w-full text-sm" onClick={suggestTags} disabled={busy !== ""}><Sparkles size={15} />{busy === "tags" ? "Generating…" : "Suggest tags"}</button>{tags.length ? <div className="space-y-2">{tags.map((item) => <button type="button" key={item.tag} className="w-full rounded-lg border border-border-dim p-3 text-left hover:border-accent" onClick={() => copy(item.tag, item.tag)}><p className="text-sm font-semibold">{item.tag}</p><p className="mt-1 text-xs text-text-muted">{item.reason}</p><span className="mt-1 block text-xs text-accent">{copied === item.tag ? "Copied" : "Copy tag"}</span></button>)}</div> : <p className="text-sm text-text-muted">Generate platform-specific tags after choosing an article.</p>}</section><section className="card-base"><h2 className="flex items-center gap-2 text-lg"><FileText size={18} className="text-accent" />Saved snippets</h2>{snippets.length ? <div className="mt-4 space-y-2">{snippets.map((snippet) => <button type="button" key={snippet.id} className="w-full rounded-lg border border-border-dim p-3 text-left hover:border-accent" onClick={() => copy(snippet.body, snippet.id)}><p className="text-sm font-semibold">{snippet.title}</p><p className="mt-1 line-clamp-2 text-xs text-text-muted">{snippet.body}</p><span className="mt-2 block text-xs text-accent">{copied === snippet.id ? "Copied" : "Copy snippet"}</span></button>)}</div> : <p className="mt-3 text-sm text-text-muted">No snippets yet.</p>}<Link className="mt-4 inline-block text-sm text-accent hover:underline" href="/portfolio">Manage your portfolio →</Link></section></aside></div> : null}
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {busy && busy !== "seo" && busy !== "save" && busy !== "export" ? <Loader2 className="animate-spin text-accent" /> : null}
    </div>
  );
}
