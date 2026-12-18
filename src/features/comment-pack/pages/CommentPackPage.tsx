"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Clipboard, ExternalLink, Link2, Loader2, MessageSquare, Search, Sparkles } from "lucide-react";
import { brand } from "@/config/brand.config";
import { trackCommentPackEvent } from "@/features/comment-pack/lib/tracking";
import type { CommentPackVariant, CommentPackVideo } from "@/features/comment-pack/lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

type ApiResponse = { videos?: CommentPackVideo[]; variants?: CommentPackVariant[]; pack?: { id: string; share_slug: string }; error?: string };

async function post<T extends ApiResponse>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T;
  if (!response.ok) throw new Error(data.error ?? "Request failed.");
  return data;
}

const inputClass = "input-base mt-2 w-full";

export default function CommentPackPage() {
  const [query, setQuery] = useState("");
  const [niche, setNiche] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [packTitle, setPackTitle] = useState("");
  const [videos, setVideos] = useState<CommentPackVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<CommentPackVideo | null>(null);
  const [variants, setVariants] = useState<CommentPackVariant[]>([]);
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState("");

  async function search() {
    const value = query.trim();
    if (!value) return;
    setBusy("search");
    setError("");
    try {
      const result = await post<{ videos: CommentPackVideo[] }>("/api/comment-pack/search", { query: value });
      setVideos(result.videos ?? []);
      setSelectedVideo(null);
      setVariants([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not search videos.");
    } finally {
      setBusy("");
    }
  }

  async function generate() {
    if (!niche.trim() || !destinationUrl.trim()) {
      setError("Add a topic and destination URL before generating.");
      return;
    }
    setBusy("generate");
    setError("");
    try {
      const result = await post<{ variants: CommentPackVariant[] }>("/api/comment-pack/generate", {
        niche,
        destinationUrl,
        video: selectedVideo,
      });
      setVariants(result.variants ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate comments.");
    } finally {
      setBusy("");
    }
  }

  async function save() {
    if (!variants.length) return;
    setBusy("save");
    setError("");
    try {
      const result = await post<{ pack: { id: string; share_slug: string } }>("/api/comment-pack/packs", {
        title: packTitle || `${niche.trim()} comment pack`,
        niche,
        destinationUrl,
        videos: selectedVideo ? [selectedVideo] : videos.slice(0, 3),
        variants,
      });
      const url = `${window.location.origin}/share/${result.pack.share_slug}`;
      setShareUrl(url);
      trackCommentPackEvent("comment_pack_click", { packSlug: result.pack.share_slug, targetUrl: url });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save pack.");
    } finally {
      setBusy("");
    }
  }

  async function copyVariant(variant: CommentPackVariant) {
    try {
      await navigator.clipboard.writeText(variant.text);
      setCopied(variant.id);
      trackCommentPackEvent("comment_pack_copy", { targetUrl: destinationUrl });
      window.setTimeout(() => setCopied((current) => current === variant.id ? null : current), 1600);
    } catch {
      setError("Could not copy this comment. Select the text and copy it directly.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><MessageSquare size={15} />Comment pack</p>
        <h1 className="brand-font text-3xl text-text-primary sm:text-4xl">Find a conversation worth joining</h1>
        <p className="subtitle max-w-2xl">Search YouTube, choose a relevant video, and prepare several helpful comments for your review. {brand.productName} never posts for you.</p>
        <div className="flex flex-wrap gap-3 text-sm"><Link href="/pages" className="btn-ghost"><Clipboard size={15} />My packs</Link><Link href="/share" className="btn-ghost"><Link2 size={15} />Share vault</Link></div>
      </header>

      <section className="card-base space-y-5">
        <div className="flex items-center gap-3"><span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-accent">1</span><h2 className="text-xl text-text-primary">Find videos</h2></div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className="input-base min-w-0 flex-1" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void search(); }} placeholder="e.g. beginner meal prep" aria-label="Search YouTube videos" />
          <button type="button" className="btn-primary" onClick={() => void search()} disabled={busy !== "" || !query.trim()}>{busy === "search" ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />}Search YouTube</button>
        </div>
        {videos.length > 0 ? <div className="grid gap-3 md:grid-cols-2">{videos.map((video) => <button type="button" key={video.id} onClick={() => setSelectedVideo(video)} className={`rounded-xl border p-4 text-left transition-colors ${selectedVideo?.id === video.id ? "border-accent bg-brand-tint" : "border-border-dim hover:border-accent/50"}`}><div className="flex gap-3"><div className="min-w-0 flex-1"><p className="font-semibold text-text-primary">{video.title}</p><p className="mt-1 text-xs text-text-muted">{video.channel}{video.viewCount != null ? ` · ${video.viewCount.toLocaleString()} views` : ""}</p><p className="mt-2 line-clamp-2 text-sm text-text-secondary">{video.description || "Open this video to review the conversation."}</p></div><ExternalLink size={15} className="shrink-0 text-text-muted" /></div></button>)}</div> : <p className="text-sm text-text-muted">Search results will appear here. Add an API key in the server environment to connect YouTube.</p>}
      </section>

      <section className="card-base space-y-5">
        <div className="flex items-center gap-3"><span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-accent">2</span><h2 className="text-xl text-text-primary">Set the comment brief</h2></div>
        {selectedVideo ? <p className="rounded-lg border border-accent/20 bg-brand-tint p-3 text-sm text-text-secondary">Selected: <span className="font-semibold text-text-primary">{selectedVideo.title}</span> · <a href={selectedVideo.url} target="_blank" rel="noreferrer" onClick={() => trackCommentPackEvent("comment_pack_click", { targetUrl: selectedVideo.url })} className="text-accent hover:underline">Open video</a></p> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-text-secondary">Topic<input className={inputClass} value={niche} onChange={(event) => setNiche(event.target.value)} placeholder="What is this conversation about?" maxLength={120} /></label>
          <label className="text-sm text-text-secondary">Destination URL<input className={inputClass} value={destinationUrl} onChange={(event) => setDestinationUrl(event.target.value)} placeholder="https://your-site.example/guide" type="url" maxLength={2000} /></label>
          <label className="text-sm text-text-secondary md:col-span-2">Pack name <span className="text-text-muted">(optional)</span><input className={inputClass} value={packTitle} onChange={(event) => setPackTitle(event.target.value)} placeholder="My helpful YouTube comments" maxLength={140} /></label>
        </div>
        <button type="button" className="btn-primary w-fit" onClick={() => void generate()} disabled={busy !== ""}><Sparkles size={17} />{busy === "generate" ? "Generating…" : "Generate comment variants"}</button>
        <GenerationProgress active={busy === "generate" || busy === "search"} label={busy === "search" ? "Searching YouTube..." : "Generating comment variants..."} />
      </section>

      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300" role="alert">{error}</p> : null}
      {variants.length > 0 ? <section className="card-base space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-accent">3 · Review and save</p><h2 className="mt-1 text-xl text-text-primary">{variants.length} comment variants</h2></div><button type="button" className="btn-primary" onClick={() => void save()} disabled={busy !== ""}>{busy === "save" ? <Loader2 size={16} className="animate-spin" /> : <Clipboard size={16} />}{shareUrl ? "Saved" : "Save pack"}</button></div>
        <div className="space-y-3">{variants.map((variant) => <article key={variant.id} className="rounded-xl border border-border-dim p-4"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wider text-accent">{variant.label}</span><button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => void copyVariant(variant)}><>{copied === variant.id ? <Check size={14} /> : <Clipboard size={14} />}</>{copied === variant.id ? "Copied" : "Copy"}</button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">{variant.text}</p></article>)}</div>
        {shareUrl ? <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Saved. Share this review link: <a href={shareUrl} target="_blank" rel="noreferrer" className="underline">{shareUrl}</a></p> : null}
      </section> : null}
    </div>
  );
}
