"use client";

import { useEffect, useState } from "react";
import { Copy, Download, Loader2, Pin, RefreshCw } from "lucide-react";
import { GenerationProgress } from "@/components/ui/generation-progress";

interface PinRow { id: string; headline: string; title: string; description: string; keywords: string[]; image_url?: string | null }
interface Site { slug: string; status: string; product_name?: string | null; title: string }

export default function TrafficPinsPage({ assetId }: { assetId: string }) {
  const [pins, setPins] = useState<PinRow[]>([]);
  const [site, setSite] = useState<Site | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    const [pinsResponse, siteResponse] = await Promise.all([fetch(`/api/pins/generate?siteId=${assetId}`), fetch(`/api/assets/${assetId}`)]);
    const pinsPayload = (await pinsResponse.json()) as { pins?: PinRow[]; error?: string };
    const sitePayload = (await siteResponse.json()) as { site?: Site; error?: string };
    if (!pinsResponse.ok) setError(pinsPayload.error || "Could not load pins.");
    else setPins(pinsPayload.pins ?? []);
    if (siteResponse.ok && sitePayload.site) setSite(sitePayload.site);
    else if (!error) setError(sitePayload.error || "Could not load destination.");
    setLoading(false);
  }
  // This effect owns the remote pin and destination synchronization.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, [assetId]);
  async function generate() {
    setBusy(true); setError("");
    const response = await fetch("/api/pins/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId: assetId, regenerate: pins.length > 0 }) });
    const payload = (await response.json()) as { pins?: PinRow[]; error?: string };
    if (!response.ok) setError(payload.error || "Could not generate pins."); else setPins(payload.pins ?? []);
    setBusy(false);
  }
  function destination(pinId: string) {
    if (!site || typeof window === "undefined") return "";
    return `${window.location.origin}/m/${site.slug}?src=pinterest&pin=${pinId}`;
  }
  return <section className="mx-auto w-full max-w-6xl"><header className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-accent"><Pin size={14} className="mr-1 inline" /> Pinterest workspace</p><h1 className="mt-1 text-3xl text-text-primary">{site?.product_name || site?.title || "Traffic pins"}</h1><p className="mt-2 text-sm text-text-secondary">Generate, save, and manually post these traffic assets.</p></div><button type="button" className="btn-primary" disabled={busy || loading || site?.status !== "live"} onClick={() => void generate()}>{busy ? <Loader2 className="animate-spin" size={16} /> : pins.length ? <RefreshCw size={16} /> : <Pin size={16} />}{site?.status !== "live" ? "Publish first" : pins.length ? "Regenerate pins" : "Generate 10 pins"}</button></header>
    <GenerationProgress active={busy} label="Generating Pinterest pins..." />
    {site?.status !== "live" ? <p className="alert-banner">Publish this money page before using its Pinterest destinations.</p> : null}{error ? <p className="alert-banner mt-3">{error}</p> : null}
    {loading ? <div className="card-base mt-5 flex items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading pins…</div> : <div className="mt-5 grid gap-4 md:grid-cols-2">{pins.map((pin) => <article key={pin.id} className="card-base"><div className="mb-4 flex aspect-[1.6] items-center justify-center rounded-lg border border-border-dim bg-brand-tint p-5 text-center text-lg font-semibold text-text-primary">{pin.headline}</div><h2 className="text-lg text-text-primary">{pin.title}</h2><p className="mt-2 text-sm text-text-secondary">{pin.description}</p><div className="mt-3 flex flex-wrap gap-2">{pin.keywords.map((keyword) => <span key={keyword} className="rounded-full bg-brand-tint px-2 py-1 text-xs text-text-secondary">{keyword}</span>)}</div><div className="mt-4 rounded-lg border border-border-dim p-3 text-xs text-text-muted break-all">{destination(pin.id)}</div><div className="mt-4 flex flex-wrap gap-2"><a className="btn-secondary" href={`/api/pins/${pin.id}/image`} download><Download size={15} /> Download image</a><button type="button" className="btn-secondary" onClick={() => void navigator.clipboard.writeText(`${pin.title}\n\n${pin.description}\n\n${destination(pin.id)}`)}><Copy size={15} /> Copy post</button></div></article>)}</div>}
  </section>;
}
