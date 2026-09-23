"use client";

import { useEffect, useState } from "react";
import { Check, Clipboard, ExternalLink, MessageSquare } from "lucide-react";
import { brand } from "@/config/brand.config";
import { trackCommentPackEvent } from "@/features/comment-pack/lib/tracking";
import type { CommentPack } from "@/features/comment-pack/lib/types";

export default function PublicCommentPackPage({ pack }: { pack: CommentPack }) {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    trackCommentPackEvent("comment_pack_open", { packSlug: pack.share_slug });
  }, [pack.share_slug]);

  async function copy(variantId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(variantId);
      trackCommentPackEvent("comment_pack_copy", { packSlug: pack.share_slug, targetUrl: pack.destination_url });
      window.setTimeout(() => setCopied((current) => current === variantId ? null : current), 1600);
    } catch {
      // Clipboard permissions vary by browser; the text remains selectable.
    }
  }

  return (
    <main className="min-h-screen bg-page px-4 py-10 text-text-primary sm:px-6">
      <article className="mx-auto max-w-4xl">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><MessageSquare size={15} />{brand.productName} · Comment pack</p>
        <h1 className="mt-3 brand-font text-3xl sm:text-5xl">{pack.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">Review-ready comments for <strong className="text-text-primary">{pack.niche}</strong>. Choose the wording that fits the conversation, then copy and personalize it before posting.</p>
        <div className="mt-8 rounded-2xl border border-border-dim bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">Suggested destination</p>
          <a href={pack.destination_url} target="_blank" rel="noreferrer" onClick={() => trackCommentPackEvent("comment_pack_click", { packSlug: pack.share_slug, targetUrl: pack.destination_url })} className="mt-2 inline-flex max-w-full items-center gap-2 break-all text-sm text-accent hover:underline"><ExternalLink size={14} />{pack.destination_url}</a>
        </div>
        {pack.videos.length ? <section className="mt-8"><h2 className="text-xl">Video context</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{pack.videos.map((video) => <a key={video.id} href={video.url} target="_blank" rel="noreferrer" onClick={() => trackCommentPackEvent("comment_pack_click", { packSlug: pack.share_slug, targetUrl: video.url })} className="rounded-xl border border-border-dim p-4 hover:border-accent/50"><p className="font-semibold">{video.title}</p><p className="mt-1 text-xs text-text-muted">{video.channel}</p></a>)}</div></section> : null}
        <section className="mt-8"><div className="flex items-center justify-between gap-3"><h2 className="text-xl">Comment variants</h2><span className="text-xs text-text-muted">{pack.variants.length} options</span></div><div className="mt-3 space-y-3">{pack.variants.map((variant) => <div key={variant.id} className="rounded-xl border border-border-dim bg-surface p-5"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wider text-accent">{variant.label}</span><button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => void copy(variant.id, variant.text)}>{copied === variant.id ? <Check size={14} /> : <Clipboard size={14} />}{copied === variant.id ? "Copied" : "Copy"}</button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">{variant.text}</p></div>)}</div></section>
        <p className="mt-10 border-t border-border-dim pt-5 text-xs text-text-muted">Shared with {brand.productName}. Review and personalize every comment before posting.</p>
      </article>
    </main>
  );
}
