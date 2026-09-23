"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Clipboard, ExternalLink, Link2, Loader2, MessageSquare, Trash2 } from "lucide-react";
import type { CommentPack } from "@/features/comment-pack/lib/types";
import { trackCommentPackEvent } from "@/features/comment-pack/lib/tracking";

export default function CommentPackVaultPage() {
  const [packs, setPacks] = useState<CommentPack[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/comment-pack/packs")
      .then(async (response) => {
        const data = (await response.json()) as { packs?: CommentPack[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load packs.");
        setPacks(data.packs ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load packs."));
  }, []);

  async function copy(value: string, id: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      trackCommentPackEvent("comment_pack_click", { packSlug: id, targetUrl: value });
      window.setTimeout(() => setCopied((current) => current === id ? null : current), 1600);
    } catch {
      setError("Could not copy the share link.");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this comment pack?")) return;
    setBusy(id);
    try {
      const response = await fetch(`/api/comment-pack/packs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not delete pack.");
      setPacks((current) => current.filter((pack) => pack.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete pack.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><MessageSquare size={15} />Comment vault</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Your saved comment packs</h1>
        <p className="mt-3 subtitle">Keep reviewed variants together with the video context and a shareable read-only link.</p>
        <Link href="/create" className="btn-primary mt-5 inline-flex">Create a pack</Link>
      </header>
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {packs.length ? <div className="grid gap-4 md:grid-cols-2">{packs.map((pack) => {
        const shareUrl = `${typeof window === "undefined" ? "" : window.location.origin}/share/${pack.share_slug}`;
        return <article className="card-base flex flex-col gap-4" key={pack.id}>
          <div><h2 className="text-xl font-semibold text-text-primary">{pack.title}</h2><p className="mt-1 text-sm text-text-muted">{pack.niche} · {pack.variants.length} variants · {new Date(pack.created_at).toLocaleDateString()}</p></div>
          <div className="flex flex-wrap gap-2 text-xs text-text-muted"><span className="rounded-full border border-border-dim px-2 py-1">{pack.videos.length} videos</span><a href={pack.destination_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-border-dim px-2 py-1 hover:text-accent"><ExternalLink size={12} />Destination</a></div>
          <div className="mt-auto flex flex-wrap gap-2"><button type="button" className="btn-primary flex-1 text-xs" onClick={() => void copy(shareUrl, pack.share_slug)}>{copied === pack.share_slug ? <Check size={14} /> : <Link2 size={14} />}{copied === pack.share_slug ? "Copied" : "Copy share link"}</button><Link href={`/share/${pack.share_slug}`} target="_blank" className="btn-ghost text-xs"><ExternalLink size={14} />Open</Link><button type="button" className="btn-ghost text-red-300" onClick={() => void remove(pack.id)} disabled={busy !== ""} aria-label={`Delete ${pack.title}`}>{busy === pack.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}</button></div>
        </article>;
      })}</div> : <div className="card-base flex flex-col items-center gap-3 py-12 text-center text-text-muted"><Clipboard size={30} /><p>No packs saved yet. Search for a video and create your first review-ready set.</p></div>}
    </div>
  );
}
