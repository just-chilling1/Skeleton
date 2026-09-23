"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, ExternalLink, Loader2, WandSparkles } from "lucide-react";
import { brand } from "@/config/brand.config";

type SyncState = "idle" | "working" | "complete";

interface SavedBridge {
  id: string;
  slug: string;
  title: string;
  niche: string;
}

export function SyncWizard() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<SyncState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [bridge, setBridge] = useState<SavedBridge | null>(null);

  async function syncProduct() {
    setError(null);
    setState("working");

    try {
      const analyzeResponse = await fetch("/api/analyze-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const analyzed = (await analyzeResponse.json()) as {
        data?: { title: string; description: string; image: string | null };
        error?: string;
      };
      if (!analyzeResponse.ok || !analyzed.data) {
        throw new Error(analyzed.error ?? "We could not analyze that URL.");
      }

      const reviewResponse = await fetch("/api/generate-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, product: analyzed.data }),
      });
      const reviewed = (await reviewResponse.json()) as {
        data?: Record<string, unknown>;
        error?: string;
      };
      if (!reviewResponse.ok || !reviewed.data) {
        throw new Error(reviewed.error ?? "We could not prepare the review.");
      }

      const saveResponse = await fetch("/api/bridges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          affiliateUrl: url,
          product: analyzed.data,
          content: reviewed.data,
        }),
      });
      const saved = (await saveResponse.json()) as {
        data?: SavedBridge;
        error?: string;
      };
      if (!saveResponse.ok || !saved.data) {
        throw new Error(saved.error ?? "We could not save the bridge.");
      }

      setBridge(saved.data);
      setState("complete");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sync failed. Try again.");
      setState("idle");
    }
  }

  if (state === "working") {
    return (
      <section className="card-base flex min-h-64 flex-col items-center justify-center gap-5 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-accent" aria-hidden />
        <div>
          <h2 className="text-xl text-text-primary">Preparing your bridge</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Reading the offer, drafting helpful copy, and saving your page.
          </p>
        </div>
        <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-border-dim">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-accent" />
        </div>
      </section>
    );
  }

  if (state === "complete" && bridge) {
    return (
      <section className="card-base flex flex-col items-center gap-5 text-center">
        <CheckCircle2 className="h-12 w-12 text-success" aria-hidden />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-success">Ready to share</p>
          <h2 className="mt-2 text-2xl text-text-primary">{bridge.title}</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Your review page is live and ready for visitors.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/review/${bridge.slug}`} target="_blank" className="btn-primary">
            Open public page <ExternalLink size={16} />
          </Link>
          <Link href="/bridges" className="btn-secondary">
            Manage bridges <ArrowRight size={16} />
          </Link>
          <button type="button" className="btn-ghost" onClick={() => { setBridge(null); setUrl(""); setState("idle"); }}>
            Sync another
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card-base">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-lg bg-brand-tint p-2 text-accent">
          <WandSparkles size={20} aria-hidden />
        </div>
        <div>
          <h2 className="text-xl text-text-primary">Create a bridge page</h2>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            Paste an affiliate offer URL. {brand.productName} will create a review page you can share.
          </p>
        </div>
      </div>
      <label htmlFor="affiliate-url" className="mb-2 block text-sm font-medium text-text-primary">
        Affiliate offer URL
      </label>
      <input
        id="affiliate-url"
        type="url"
        required
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter" && url.trim()) void syncProduct(); }}
        placeholder="https://example.com/your-offer"
        className="input-base w-full"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={!url.trim()} onClick={() => void syncProduct()} className="btn-primary">
          Build bridge <ArrowRight size={17} />
        </button>
        <span className="text-xs text-text-muted">You can edit or remove it later.</span>
      </div>
      {error ? <p role="alert" className="mt-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-red-300">{error}</p> : null}
    </section>
  );
}
