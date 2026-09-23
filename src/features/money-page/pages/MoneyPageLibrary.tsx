"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Plus } from "lucide-react";

interface Asset { id: string; product_name?: string | null; title: string; status: string; slug: string }

export default function MoneyPageLibrary() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void fetch("/api/assets/list").then((response) => response.json()).then((payload: { assets?: Asset[] }) => setAssets(payload.assets ?? [])).finally(() => setLoading(false));
  }, []);
  return <section className="mx-auto w-full max-w-5xl">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-accent">Hosted pages</p><h1 className="mt-1 text-3xl text-text-primary">Money pages</h1><p className="mt-2 text-sm text-text-secondary">Edit, preview, and publish your activated assets.</p></div><Link className="btn-primary" href="/activate"><Plus size={16} /> New asset</Link></header>
    {loading ? <div className="card-base flex items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading assets…</div> : assets.length === 0 ? <div className="card-base text-center text-text-secondary">No assets yet. <Link className="text-accent underline" href="/activate">Activate one</Link>.</div> : <div className="grid gap-3">{assets.map((asset) => <article key={asset.id} className="card-base flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg text-text-primary">{asset.product_name || asset.title}</h2><p className="text-sm text-text-secondary">{asset.status === "live" ? "Published" : "Draft"}</p></div><Link className="btn-secondary" href={`/money-page/${asset.id}`}>Open <ArrowRight size={15} /></Link></article>)}</div>}
  </section>;
}
