"use client";

import { useState } from "react";
import { Copy, Loader2, Sparkles } from "lucide-react";
import { brand } from "@/config/brand.config";
import { GenerationProgress } from "@/components/ui/generation-progress";

const NICHES = ["Weight Loss", "Make Money Online", "Health & Fitness", "Beauty & Skincare", "Relationships", "Pets"];

export default function DfyProfitPage() {
  const [affiliateLink, setAffiliateLink] = useState("");
  const [niche, setNiche] = useState(NICHES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ salesPageHtml: string; articleHtml: string; posts: string[] } | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/premium/dfy-profit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ affiliateLink, niche }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate campaign.");
      setResult({
        salesPageHtml: data.campaign?.sales_page_html ?? "",
        articleHtml: data.campaign?.article_html ?? "",
        posts: Array.isArray(data.campaign?.posts) ? data.campaign.posts : [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate campaign.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Profit campaigns</h1>
        <p className="text-text-secondary mt-2">Generate a sales page, authority article, and social posts in one pass.</p>
      </div>

      <div className="card-base flex flex-col gap-4">
        <label className="text-sm font-medium text-text-primary">Affiliate link</label>
        <input className="input-base w-full" value={affiliateLink} onChange={(e) => setAffiliateLink(e.target.value)} placeholder="https://..." />
        <label className="text-sm font-medium text-text-primary">Niche</label>
        <select className="input-base w-full" value={niche} onChange={(e) => setNiche(e.target.value)}>
          {NICHES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
        </select>
        {error ? <p className="text-sm text-red-400">{error}</p> : null}
        <button type="button" className="btn-primary w-fit" disabled={!affiliateLink || loading} onClick={generate}>
          <span className="inline-flex items-center gap-2">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {loading ? "Generating..." : "Generate campaign"}
          </span>
        </button>
        <GenerationProgress active={loading} label="Generating your profit campaign..." />
      </div>

      {result ? (
        <div className="grid gap-4">
          <div className="card-base">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="font-semibold text-text-primary">Sales page</h2>
              <button type="button" className="btn-ghost inline-flex items-center gap-2" onClick={() => navigator.clipboard.writeText(result.salesPageHtml)}>
                <Copy size={16} /> Copy HTML
              </button>
            </div>
            <div className="rounded-lg border border-border-dim p-4" dangerouslySetInnerHTML={{ __html: result.salesPageHtml }} />
          </div>
          <div className="card-base">
            <h2 className="font-semibold text-text-primary mb-3">Authority article</h2>
            <div className="rounded-lg border border-border-dim p-4" dangerouslySetInnerHTML={{ __html: result.articleHtml }} />
          </div>
          <div className="card-base">
            <h2 className="font-semibold text-text-primary mb-3">Social posts</h2>
            <ul className="space-y-3">
              {result.posts.map((post, index) => (
                <li key={index} className="rounded-lg border border-border-dim p-3 text-sm text-text-secondary">{post}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
