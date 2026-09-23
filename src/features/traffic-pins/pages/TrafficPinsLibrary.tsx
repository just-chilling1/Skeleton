"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Pin } from "lucide-react";

interface Asset { id: string; product_name?: string | null; title: string; status: string }

export default function TrafficPinsLibrary() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { void fetch("/api/assets/list").then((response) => response.json()).then((payload: { assets?: Asset[] }) => setAssets(payload.assets ?? [])).finally(() => setLoading(false)); }, []);
  return <section className="mx-auto w-full max-w-5xl"><header className="mb-6"><p className="text-xs font-semibold uppercase tracking-widest text-accent"><Pin size={14} className="mr-1 inline" /> Traffic pins</p><h1 className="mt-1 text-3xl text-text-primary">Create Pinterest assets</h1><p className="mt-2 text-sm text-text-secondary">Choose a money page, generate a saved batch, and copy the destination links.</p></header>
    {loading ? <div className="card-base flex items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading assets…</div> : assets.length === 0 ? <div className="card-base text-text-secondary">Activate an asset before creating traffic pins.</div> : <div className="grid gap-3">{assets.map((asset) => <article key={asset.id} className="card-base flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg text-text-primary">{asset.product_name || asset.title}</h2><p className="text-sm text-text-secondary">{asset.status === "live" ? "Live destination" : "Publish before posting pins"}</p></div><Link className="btn-secondary" href={`/traffic/pins/${asset.id}`}>Open workspace <ArrowRight size={15} /></Link></article>)}</div>}
  </section>;
}
