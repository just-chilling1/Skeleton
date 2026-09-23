"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, Loader2 } from "lucide-react";

interface ResultAsset { id: string; product: string; status: string; traffic: number; affiliateClicks: number; pins: number; ctr: number }
interface ResultsData { moneyPagesLive: number; trafficAssetsCreated: number; visitorsGenerated: number; affiliateClicks: number; assets: ResultAsset[]; activity: Array<{ at: string; text: string }>; warning?: string }

export default function ResultsPage() {
  const [data, setData] = useState<ResultsData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void fetch("/api/results").then(async (response) => { const payload = (await response.json()) as ResultsData & { error?: string }; if (!response.ok) throw new Error(payload.error || "Could not load results."); setData(payload); }).catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load results.")); }, []);
  if (!data && !error) return <div className="card-base mx-auto flex max-w-5xl items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading results…</div>;
  return <section className="mx-auto w-full max-w-6xl"><header className="mb-6"><p className="text-xs font-semibold uppercase tracking-widest text-accent"><BarChart3 size={14} className="mr-1 inline" /> Results</p><h1 className="mt-1 text-3xl text-text-primary">Asset performance</h1><p className="mt-2 text-sm text-text-secondary">Counts are read from recorded visits and affiliate clicks.</p></header>
    {error ? <p className="alert-banner">{error}</p> : null}{data?.warning ? <p className="alert-banner">{data.warning}</p> : null}
    {data ? <><div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Live pages", data.moneyPagesLive], ["Pins saved", data.trafficAssetsCreated], ["Visitors", data.visitorsGenerated], ["Clicks", data.affiliateClicks]].map(([label, value]) => <div key={String(label)} className="card-base"><p className="text-sm text-text-secondary">{label}</p><p className="mt-2 text-3xl text-text-primary">{value}</p></div>)}</div>
      {data.assets.length === 0 ? <div className="card-base text-center text-text-secondary">No activated assets yet. <Link className="text-accent underline" href="/activate">Activate an asset</Link>.</div> : <div className="grid gap-3">{data.assets.map((asset) => <article key={asset.id} className="card-base flex flex-wrap items-center justify-between gap-3"><div><Link href={`/money-page/${asset.id}`} className="text-lg text-text-primary underline">{asset.product}</Link><p className="mt-1 text-sm text-text-secondary">{asset.status} · {asset.traffic} visitors · {asset.affiliateClicks} clicks · {asset.ctr.toFixed(1)}% CTR</p></div><div className="flex gap-2"><Link className="btn-secondary" href={`/traffic/pins/${asset.id}`}>Pins <ArrowRight size={14} /></Link><Link className="btn-secondary" href={`/money-page/${asset.id}`}>Edit</Link></div></article>)}</div>}
      <div className="card-base mt-5"><h2 className="text-lg text-text-primary">Recent activity</h2>{data.activity.length ? <ul className="mt-3 grid gap-2">{data.activity.map((item) => <li key={`${item.at}-${item.text}`} className="flex justify-between gap-3 border-b border-border-dim py-2 text-sm text-text-secondary"><span>{item.text}</span><time>{new Date(item.at).toLocaleDateString()}</time></li>)}</ul> : <p className="mt-3 text-sm text-text-secondary">No activity yet.</p>}</div>
    </> : null}</section>;
}
