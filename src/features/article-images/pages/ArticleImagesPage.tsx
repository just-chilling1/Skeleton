"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import type { Article, ArticleImage } from "@/features/article-wizard/lib/types";

const slots = [
  { position: "top" as const, label: "Hero image", direction: "editorial cover image" },
  { position: "middle" as const, label: "In-article image", direction: "clear educational illustration" },
  { position: "bottom" as const, label: "Social share image", direction: "warm, inviting action-oriented visual" },
];

export default function ArticleImagesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selected, setSelected] = useState<Article | null>(null);
  const [images, setImages] = useState<ArticleImage[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/articles").then(async (response) => {
      if (!response.ok) return;
      const data = (await response.json()) as { articles?: Article[] };
      setArticles(data.articles ?? []);
      const queryId = new URLSearchParams(window.location.search).get("articleId");
      const initial = (data.articles ?? []).find((item) => item.id === queryId);
      if (initial) { setSelected(initial); setImages(initial.images ?? []); }
    }).catch(() => setError("Could not load articles."));
  }, []);

  async function generate(position: ArticleImage["position"], direction: string) {
    if (!selected) return;
    setBusy(position); setError("");
    try {
      const response = await fetch("/api/generate-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: `Create a polished article image for "${selected.title}". Direction: ${direction}. No text, logos, or watermarks.` }) });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Image generation failed.");
      setImages((current) => [...current.filter((item) => item.position !== position), { id: crypto.randomUUID(), url: data.url!, alt: `${selected.title} ${position} image`, position }]);
    } catch (e) { setError(e instanceof Error ? e.message : "Image generation failed."); }
    finally { setBusy(""); }
  }

  async function save() {
    if (!selected) return;
    setBusy("save"); setError("");
    try {
      const response = await fetch(`/api/articles?id=${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ images }) });
      const data = (await response.json()) as { article?: Article; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save images.");
      if (data.article) setSelected(data.article);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save images."); }
    finally { setBusy(""); }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header><p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Article images</p><h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Give your article a visual system</h1><p className="mt-3 subtitle">Generate a hero, supporting visual, and social share image. You can also keep this step manual.</p></header>
      <section className="card-base"><label className="block text-sm text-text-secondary">Article<select className="input-base mt-2 w-full" value={selected?.id ?? ""} onChange={(e) => { const next = articles.find((item) => item.id === e.target.value) ?? null; setSelected(next); setImages(next?.images ?? []); }}><option value="">Select a saved article</option>{articles.map((article) => <option value={article.id} key={article.id}>{article.title}</option>)}</select></label>{!articles.length ? <p className="mt-4 text-sm text-text-muted">Save an article in the <Link className="text-accent hover:underline" href="/create">article wizard</Link> first.</p> : null}</section>
      {selected ? <section className="grid gap-5 md:grid-cols-3">{slots.map((slot) => { const image = images.find((item) => item.position === slot.position); return <div className="card-base flex flex-col gap-4" key={slot.position}><div><h2 className="flex items-center gap-2 text-lg"><ImageIcon size={18} className="text-accent" />{slot.label}</h2><p className="mt-1 text-xs text-text-muted">{slot.direction}</p></div>{image ? <img src={image.url} alt={image.alt} className="aspect-video w-full rounded-lg object-cover" /> : <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border-dim text-text-muted"><ImageIcon size={28} /></div>}<button type="button" className="btn-secondary w-full text-sm" onClick={() => generate(slot.position, slot.direction)} disabled={busy !== ""}>{busy === slot.position ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}{image ? "Regenerate" : "Generate"}</button></div>; })}</section> : null}
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      <div className="flex flex-wrap justify-between gap-3"><Link href="/create" className="btn-ghost"><ArrowLeft size={16} />Back to wizard</Link>{selected ? <div className="flex gap-3"><button type="button" onClick={save} disabled={busy !== ""} className="btn-primary">{busy === "save" ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}Save images</button><Link href={`/publish?articleId=${selected.id}`} className="btn-secondary">Continue to publish</Link></div> : null}</div>
    </div>
  );
}
