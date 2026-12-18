"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Loader2, MessageSquare, Search, Zap } from "lucide-react";
import { GenerationProgress } from "@/components/ui/generation-progress";

interface Bridge {
  id: string;
  slug?: string | null;
  public_slug?: string | null;
  title: string;
  affiliate_url: string;
  niche?: string | null;
}

interface Target {
  url: string;
  comment?: string;
  loading?: boolean;
  copied?: boolean;
}

function displayUrl(value: string) {
  try {
    const url = new URL(value);
    return `${url.hostname}${url.pathname === "/" ? "" : url.pathname}`;
  } catch {
    return value;
  }
}

export default function TrafficHubPage() {
  const [bridges, setBridges] = useState<Bridge[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [niche, setNiche] = useState("");
  const [targets, setTargets] = useState<Target[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/bridges")
      .then(async (response) => {
        const payload = (await response.json()) as { data?: Bridge[]; error?: string };
        if (!response.ok) throw new Error(payload.error ?? "Could not load bridge pages.");
        setBridges(payload.data ?? []);
        if (payload.data?.[0]) {
          setSelectedId(payload.data[0].id);
          setNiche(payload.data[0].niche ?? "");
        }
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load bridges."))
      .finally(() => setLoading(false));
  }, []);

  const selected = bridges.find((bridge) => bridge.id === selectedId);

  async function findTargets() {
    if (!selected) return;
    setSearching(true);
    setError(null);
    setTargets([]);
    try {
      const response = await fetch("/api/scrape-urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords: selected.title, niche }),
      });
      const payload = (await response.json()) as { urls?: string[]; error?: string };
      if (!response.ok || !payload.urls) throw new Error(payload.error ?? "Could not find targets.");
      setTargets(payload.urls.map((url) => ({ url })));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not find targets.");
    } finally {
      setSearching(false);
    }
  }

  async function generateComment(index: number) {
    if (!selected) return;
    setTargets((current) => current.map((target, targetIndex) => targetIndex === index ? { ...target, loading: true } : target));
    const bridgePath = `${window.location.origin}/review/${selected.slug ?? selected.public_slug ?? selected.id}`;
    try {
      const response = await fetch("/api/generate-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrl: targets[index].url, bridgeUrl: bridgePath, niche: niche || selected.title }),
      });
      const payload = (await response.json()) as { comment?: string; error?: string };
      if (!response.ok || !payload.comment) throw new Error(payload.error ?? "Could not generate a comment.");
      setTargets((current) => current.map((target, targetIndex) => targetIndex === index ? { ...target, comment: payload.comment, loading: false } : target));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate a comment.");
      setTargets((current) => current.map((target, targetIndex) => targetIndex === index ? { ...target, loading: false } : target));
    }
  }

  async function saveNiche() {
    if (!selected) return;
    await fetch("/api/bridges", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, niche }),
    });
    setBridges((current) => current.map((bridge) => bridge.id === selected.id ? { ...bridge, niche } : bridge));
  }

  if (loading) return <div className="card-base flex items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading bridge pages…</div>;
  if (!bridges.length) return <div className="card-base text-text-secondary">Create a bridge page first, then return here to find promotion targets.</div>;

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="card-base">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-brand-tint p-2 text-accent"><Zap size={20} /></div>
          <div><h2 className="text-xl text-text-primary">Find places to share</h2><p className="mt-1 text-sm text-text-secondary">Discover relevant discussions and prepare a helpful response. You stay in control of posting.</p></div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="text-sm font-medium text-text-primary">Bridge page<select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); const bridge = bridges.find((item) => item.id === event.target.value); setNiche(bridge?.niche ?? ""); }} className="input-base mt-2 w-full"><option value="">Choose a bridge</option>{bridges.map((bridge) => <option key={bridge.id} value={bridge.id}>{bridge.title}</option>)}</select></label>
          <label className="text-sm font-medium text-text-primary">Topic or niche<input value={niche} onChange={(event) => setNiche(event.target.value)} onBlur={() => void saveNiche()} className="input-base mt-2 w-full" placeholder="e.g. productivity" /></label>
          <button type="button" disabled={searching || !selected} onClick={() => void findTargets()} className="btn-primary"><Search size={17} /> {searching ? "Searching…" : "Find targets"}</button>
        </div>
        <div className="mt-4">
          <GenerationProgress
            active={searching || targets.some((target) => target.loading)}
            label={searching ? "Finding promotion targets..." : "Writing your comment..."}
          />
        </div>
      </section>
      {error ? <p role="alert" className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-red-300">{error}</p> : null}
      {targets.length ? <section className="grid gap-4 md:grid-cols-2">
        {targets.map((target, index) => <article key={target.url} className="card-base flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-accent">Target {index + 1}</p><a href={target.url} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 truncate text-sm text-text-primary hover:text-accent"><ExternalLink size={15} /> {displayUrl(target.url)}</a></div><span className="rounded-full bg-success/10 px-2 py-1 text-[11px] text-emerald-300">Review first</span></div>
          {target.comment ? <div className="rounded-lg border border-border-dim bg-page p-3 text-sm leading-relaxed text-text-secondary">{target.comment}</div> : null}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={target.loading} onClick={() => void generateComment(index)} className="btn-secondary px-3 py-2 text-sm"><MessageSquare size={15} /> {target.loading ? "Writing…" : target.comment ? "Regenerate" : "Write comment"}</button>
            {target.comment ? <button type="button" className="btn-ghost px-3 py-2 text-sm" onClick={() => { void navigator.clipboard.writeText(target.comment ?? ""); setTargets((current) => current.map((item, targetIndex) => targetIndex === index ? { ...item, copied: true } : item)); }} >{target.copied ? <Check size={15} className="text-success" /> : <Copy size={15} />} {target.copied ? "Copied" : "Copy"}</button> : null}
            <a href={target.url} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-2 text-sm">Open page</a>
          </div>
        </article>)}
      </section> : null}
    </div>
  );
}
