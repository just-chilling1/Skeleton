"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Link2, Loader2 } from "lucide-react";
import type { CommentPack } from "@/features/comment-pack/lib/types";
import { trackCommentPackEvent } from "@/features/comment-pack/lib/tracking";

export default function ShareVaultPage() {
  const [packs, setPacks] = useState<CommentPack[]>([]);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/comment-pack/packs")
      .then(async (response) => {
        const data = (await response.json()) as { packs?: CommentPack[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load share links.");
        setPacks(data.packs ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load share links."));
  }, []);

  async function copy(pack: CommentPack) {
    const url = `${window.location.origin}/share/${pack.share_slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(pack.id);
      trackCommentPackEvent("comment_pack_click", { packSlug: pack.share_slug, targetUrl: url });
      window.setTimeout(() => setCopied((current) => current === pack.id ? "" : current), 1600);
    } catch {
      setError("Could not copy this link.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><Link2 size={15} />Share vault</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Review links for your comment packs</h1>
        <p className="mt-3 subtitle">Share a read-only pack with a teammate or keep a review link handy before you copy comments to YouTube.</p>
        <Link href="/create" className="btn-primary mt-5 inline-flex">Create a pack</Link>
      </header>
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {packs.length ? <div className="grid gap-3">{packs.map((pack) => <div key={pack.id} className="card-base flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold text-text-primary">{pack.title}</h2><p className="mt-1 text-sm text-text-muted">{pack.niche} · {pack.variants.length} variants</p></div><button type="button" className="btn-primary text-xs" onClick={() => void copy(pack)}>{copied === pack.id ? <Check size={14} /> : <Copy size={14} />}{copied === pack.id ? "Copied" : "Copy share link"}</button></div>)}</div> : <div className="card-base flex flex-col items-center gap-3 py-12 text-center text-text-muted"><Loader2 size={24} className="animate-spin" /><p>Loading your share links…</p></div>}
    </div>
  );
}
