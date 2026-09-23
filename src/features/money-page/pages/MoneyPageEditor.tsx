"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ExternalLink, Loader2, Save, Send } from "lucide-react";
import { brand } from "@/config/brand.config";
import type { MoneyPageCopy, MoneyPageTheme } from "@/features/money-page/lib/types";

const fields: Array<keyof Pick<MoneyPageCopy, "headline" | "subheadline" | "productIntro" | "overview" | "review" | "finalRecommendation">> = [
  "headline", "subheadline", "productIntro", "overview", "review", "finalRecommendation",
];

export default function MoneyPageEditor() {
  const { assetId } = useParams<{ assetId: string }>();
  const router = useRouter();
  const [site, setSite] = useState<Record<string, unknown> | null>(null);
  const [copy, setCopy] = useState<MoneyPageCopy | null>(null);
  const [theme, setTheme] = useState<MoneyPageTheme>("default");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch(`/api/assets/${assetId}`);
    const payload = (await response.json()) as { site?: Record<string, unknown>; error?: string };
    if (!response.ok || !payload.site) return setError(payload.error || "Could not load asset.");
    setSite(payload.site);
    if (payload.site.sales_page_json && typeof payload.site.sales_page_json === "object") setCopy(payload.site.sales_page_json as MoneyPageCopy);
    const config = payload.site.theme_config;
    if (config && typeof config === "object" && "moneyTheme" in config) {
      const value = (config as { moneyTheme?: unknown }).moneyTheme;
      if (value === "soft" || value === "contrast") setTheme(value);
    }
  }

  // This effect owns the remote asset synchronization for the selected route.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, [assetId]);

  async function save(action?: "publish") {
    if (!copy) return;
    setBusy(action || "save");
    setError("");
    const response = await fetch(`/api/assets/${assetId}`, {
      method: action ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action ? { action } : { copy, theme }),
    });
    const payload = (await response.json()) as { site?: Record<string, unknown>; error?: string };
    if (!response.ok || !payload.site) setError(payload.error || "Could not save changes.");
    else {
      setSite(payload.site);
      if (payload.site.sales_page_json && typeof payload.site.sales_page_json === "object") setCopy(payload.site.sales_page_json as MoneyPageCopy);
      if (!action) setEditing(false);
    }
    setBusy("");
  }

  if (!site || !copy) return <div className="card-base mx-auto flex max-w-4xl items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading money page…</div>;
  const live = site.status === "live";
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-accent">{brand.productName}</p><h1 className="mt-1 text-3xl text-text-primary">Money page</h1><p className="mt-2 text-sm text-text-secondary">Edit the draft, preview it, then publish when it is ready.</p></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={() => setEditing((value) => !value)}>{editing ? "Close editor" : "Edit copy"}</button>
          <button type="button" className="btn-secondary" onClick={() => window.open(`/api/assets/${assetId}/preview`, "_blank")}><ExternalLink size={15} /> Preview</button>
          <button type="button" className="btn-primary" disabled={busy === "publish"} onClick={() => void save("publish")}><Send size={15} /> {live ? "Publish update" : "Publish"}</button>
        </div>
      </header>
      {error ? <p role="alert" className="alert-banner">{error}</p> : null}
      {live ? <p className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-emerald-300">Live at <a className="underline" href={`/m/${String(site.slug)}`} target="_blank" rel="noreferrer">/m/{String(site.slug)}</a></p> : null}
      {editing ? <div className="card-base grid gap-4">
        {fields.map((field) => <label key={field} className="text-sm text-text-primary">{field.replace(/([A-Z])/g, " $1")}<textarea className="input-base mt-2 min-h-24 w-full" value={copy[field]} onChange={(event) => setCopy({ ...copy, [field]: event.target.value })} /></label>)}
        <label className="text-sm text-text-primary">Page theme<select className="input-base mt-2 w-full" value={theme} onChange={(event) => setTheme(event.target.value as MoneyPageTheme)}><option value="default">Default</option><option value="soft">Soft</option><option value="contrast">Contrast</option></select></label>
        <button type="button" className="btn-primary w-fit" disabled={busy === "save"} onClick={() => void save()}><Save size={15} /> {busy === "save" ? "Saving…" : "Save changes"}</button>
      </div> : null}
      <div className="overflow-hidden rounded-xl border border-border-dim bg-panel">
        <div className="border-b border-border-dim px-4 py-3 text-sm text-text-secondary">Preview</div>
        <iframe title="Money page preview" className="h-[720px] w-full bg-white" srcDoc={String(site.sales_page_html || "")} />
      </div>
      <div className="flex gap-2"><button type="button" className="btn-secondary" onClick={() => router.push(`/traffic/pins/${assetId}`)}>Generate traffic pins</button><button type="button" className="btn-secondary" onClick={() => router.push("/results")}>View results</button></div>
    </section>
  );
}
