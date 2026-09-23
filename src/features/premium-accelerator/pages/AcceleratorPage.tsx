"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, ExternalLink, Filter, Loader2, Rocket } from "lucide-react";
import { brand } from "@/config/brand.config";
import { ACCELERATOR_NICHES } from "@/features/premium-accelerator/lib/catalog";

interface TemplateRow {
  id: number;
  niche: string;
  product_name: string;
  template_name: string;
  content: { headline?: string; cta?: string };
}

export default function AcceleratorPage() {
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [niche, setNiche] = useState("All");
  const [affiliateLink, setAffiliateLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [cloningId, setCloningId] = useState<number | null>(null);
  const [cloneUrl, setCloneUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/premium/accelerator");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load templates.");
        setTemplates(data.templates ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load templates.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(
    () => templates.filter((template) => niche === "All" || template.niche === niche),
    [templates, niche]
  );

  const cloneTemplate = async (templateId: number) => {
    setCloningId(templateId);
    setError(null);
    setCloneUrl(null);
    try {
      const res = await fetch("/api/premium/accelerator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, affiliateLink }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not clone template.");
      setCloneUrl(data.siteUrl ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clone template.");
    } finally {
      setCloningId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-5xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Growth accelerator</h1>
        <p className="text-text-secondary mt-2">Clone pre-built offer templates and launch faster with {brand.productName}.</p>
      </div>

      <div className="card-base flex flex-col gap-4">
        <label className="text-sm font-medium text-text-primary">Affiliate link</label>
        <input className="input-base w-full" value={affiliateLink} onChange={(e) => setAffiliateLink(e.target.value)} placeholder="https://..." />
        <div className="flex flex-wrap gap-2">
          {ACCELERATOR_NICHES.map((entry) => (
            <button
              key={entry}
              type="button"
              className={`rounded-full border px-3 py-1 text-xs ${niche === entry ? "border-accent text-accent" : "border-border-dim text-text-secondary"}`}
              onClick={() => setNiche(entry)}
            >
              <span className="inline-flex items-center gap-1"><Filter size={12} />{entry}</span>
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {cloneUrl ? (
        <div className="card-base border-accent/30 flex items-center justify-between gap-3">
          <span className="text-sm text-text-secondary">Template cloned successfully.</span>
          <a href={cloneUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2">
            View offer <ExternalLink size={16} />
          </a>
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center gap-3 text-text-secondary"><Loader2 size={18} className="animate-spin" /> Loading templates...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((template) => (
            <article key={template.id} className="card-base flex flex-col gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-accent">{template.niche}</p>
                <h2 className="text-lg font-semibold text-text-primary mt-1">{template.product_name}</h2>
                <p className="text-sm text-text-secondary">{template.template_name}</p>
              </div>
              <p className="text-sm text-text-secondary">{template.content.headline ?? "Ready-to-launch offer page"}</p>
              <button type="button" className="btn-primary mt-auto inline-flex items-center gap-2" disabled={!affiliateLink || cloningId === template.id} onClick={() => cloneTemplate(template.id)}>
                {cloningId === template.id ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />}
                Clone template
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
