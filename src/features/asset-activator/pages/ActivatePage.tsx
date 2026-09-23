"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, WandSparkles } from "lucide-react";
import { brand } from "@/config/brand.config";

export default function ActivatePage() {
  const router = useRouter();
  const [productName, setProductName] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [assetId, setAssetId] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/assets/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, productUrl, affiliateUrl }),
      });
      const payload = (await response.json()) as { assetId?: string; error?: string };
      if (!response.ok || !payload.assetId) throw new Error(payload.error || "Could not activate the asset.");
      setAssetId(payload.assetId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not activate the asset.");
    } finally {
      setBusy(false);
    }
  }

  if (assetId) {
    return (
      <section className="card-base mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <CheckCircle2 className="text-success" size={44} />
        <h1 className="text-2xl text-text-primary">Draft asset ready</h1>
        <p className="text-text-secondary">{brand.productName} prepared a page you can edit before publishing.</p>
        <button type="button" className="btn-primary" onClick={() => router.push(`/money-page/${assetId}`)}>
          Open money page <ArrowRight size={16} />
        </button>
      </section>
    );
  }

  return (
    <section className="card-base mx-auto max-w-2xl">
      <div className="mb-6 flex items-start gap-3">
        <WandSparkles className="text-accent" size={24} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Asset activator</p>
          <h1 className="mt-1 text-2xl text-text-primary">Create a hosted money page</h1>
          <p className="mt-2 text-sm text-text-secondary">Start with a product name or URL. You can edit and publish the draft next.</p>
        </div>
      </div>
      <div className="grid gap-4">
        <label className="text-sm text-text-primary">Product name<input className="input-base mt-2 w-full" value={productName} onChange={(event) => setProductName(event.target.value)} placeholder="Example product" /></label>
        <label className="text-sm text-text-primary">Product URL <span className="text-text-muted">(optional)</span><input type="url" className="input-base mt-2 w-full" value={productUrl} onChange={(event) => setProductUrl(event.target.value)} placeholder="https://example.com/product" /></label>
        <label className="text-sm text-text-primary">Affiliate URL <span className="text-text-muted">(optional)</span><input type="url" className="input-base mt-2 w-full" value={affiliateUrl} onChange={(event) => setAffiliateUrl(event.target.value)} placeholder="Uses the first saved link when blank" /></label>
      </div>
      {error ? <p role="alert" className="mt-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-red-300">{error}</p> : null}
      <button type="button" disabled={busy || (!productName.trim() && !productUrl.trim())} onClick={() => void submit()} className="btn-primary mt-6">
        {busy ? <><Loader2 className="animate-spin" size={16} /> Preparing draft…</> : <>Activate asset <ArrowRight size={16} /></>}
      </button>
    </section>
  );
}
