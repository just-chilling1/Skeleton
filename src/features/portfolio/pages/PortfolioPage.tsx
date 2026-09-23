"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Calendar, FileText, Plus, Trash2, Upload } from "lucide-react";
import type { Article } from "@/features/article-wizard/lib/types";

export default function PortfolioPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filter, setFilter] = useState<"all" | "draft" | "published">("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/articles", { signal: controller.signal })
      .then(async (response) => ({ response, data: (await response.json()) as { articles?: Article[]; error?: string } }))
      .then(({ response, data }) => {
        if (!response.ok) { setError(data.error ?? "Could not load portfolio."); return; }
        setArticles(data.articles ?? []);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError("Could not load portfolio.");
      });
    return () => controller.abort();
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this article?")) return;
    const response = await fetch(`/api/articles?id=${id}`, { method: "DELETE" });
    if (response.ok) setArticles((current) => current.filter((item) => item.id !== id));
    else setError("Could not delete article.");
  }

  const visible = articles.filter((article) => (filter === "all" || article.status === filter) && (!query || article.title.toLowerCase().includes(query.toLowerCase()) || article.niche?.toLowerCase().includes(query.toLowerCase())));
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Portfolio</p><h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Your article library</h1><p className="mt-3 subtitle">Keep drafts, published URLs, and the next content idea in one place.</p></div><Link href="/create" className="btn-primary"><Plus size={17} />New article</Link></header>
      <section className="card-base flex flex-wrap gap-3"><input className="input-base min-w-60 flex-1" placeholder="Search title or niche…" value={query} onChange={(e) => setQuery(e.target.value)} />{(["all", "draft", "published"] as const).map((value) => <button type="button" key={value} onClick={() => setFilter(value)} className={`rounded-lg px-4 py-2 text-sm capitalize ${filter === value ? "bg-brand-tint text-accent" : "text-text-secondary hover:bg-white/5"}`}>{value}</button>)}</section>
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {visible.length ? <div className="grid gap-4 md:grid-cols-2">{visible.map((article) => <article className="card-base flex flex-col gap-4" key={article.id}><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 gap-3"><div className="rounded-lg bg-brand-tint p-2 text-accent"><FileText size={18} /></div><div className="min-w-0"><h2 className="truncate text-lg">{article.title}</h2><p className="mt-1 text-sm text-text-muted">{article.niche ?? "Uncategorized"}</p></div></div><span className={`rounded-full px-2 py-1 text-xs ${article.status === "published" ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 text-text-muted"}`}>{article.status}</span></div><div className="flex items-center gap-3 text-xs text-text-muted"><span className="flex items-center gap-1"><Calendar size={13} />{new Date(article.created_at).toLocaleDateString()}</span><span>{article.content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length} words</span></div><div className="mt-auto flex flex-wrap gap-2 border-t border-border-dim pt-4"><Link href={`/publish?articleId=${article.id}`} className="btn-secondary flex-1 text-sm"><Upload size={15} />Publish</Link><Link href={`/images?articleId=${article.id}`} className="btn-ghost text-sm">Images</Link><button type="button" onClick={() => remove(article.id)} className="btn-ghost text-red-300 hover:bg-red-500/10" aria-label={`Delete ${article.title}`}><Trash2 size={15} /></button></div></article>)}</div> : <section className="card-base border-dashed py-16 text-center"><FileText className="mx-auto text-text-muted" size={30} /><h2 className="mt-4 text-xl">No articles here yet</h2><p className="mt-2 text-sm text-text-muted">Start with a niche and build your first draft.</p><Link href="/create" className="btn-primary mx-auto mt-6 w-fit">Create article</Link></section>}
    </div>
  );
}
