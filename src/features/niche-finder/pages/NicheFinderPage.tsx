"use client";

import { useState } from "react";
import Link from "next/link";
import { Lightbulb, Search, Bookmark, Copy, Check, ArrowRight } from "lucide-react";
import { brand } from "@/config/brand.config";
import type { NicheSuggestion } from "@/features/product-wizard/lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

export default function NicheFinderPage() {
  const [interest, setInterest] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<NicheSuggestion[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!interest.trim()) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const res = await fetch("/api/find-niche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interest }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not analyze niches.");
      setResults(data.niches ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze niches.");
    } finally {
      setLoading(false);
    }
  };

  const copyNiche = async (item: NicheSuggestion, index: number) => {
    const text = [
      `Niche: ${item.niche}`,
      item.description,
      "",
      "Sub-niches:",
      ...item.subniches.map((entry) => `- ${entry}`),
      "",
      `Market size: ${item.marketSize}`,
      `Competition: ${item.competition}`,
      `Profit potential: ${item.profitPotential}`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleSaved = (niche: string) => {
    setSaved((current) => (current.includes(niche) ? current.filter((item) => item !== niche) : [...current, niche]));
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Find a niche</h1>
        <p className="text-text-secondary mt-2">
          Discover profitable digital product niches for {brand.productName}, then jump straight into product creation.
        </p>
      </div>

      <div className="card-base flex flex-col gap-4">
        <label className="text-sm font-medium text-text-primary">What are you interested in or knowledgeable about?</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Lightbulb className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input
              className="input-base w-full pl-12"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="e.g. cooking, fitness, money, pets..."
            />
          </div>
          <button type="button" className="btn-primary px-6" disabled={loading} onClick={handleSearch}>
            <span className="inline-flex items-center gap-2">
              <Search size={18} />
              {loading ? "Analyzing..." : "Find niches"}
            </span>
          </button>
        </div>
        {error ? <p className="text-sm text-red-400">{error}</p> : null}
        <GenerationProgress active={loading} label="Analyzing niches..." />
      </div>

      <div className="grid gap-4">
        {results.map((item, index) => (
          <article key={`${item.niche}-${index}`} className="card-base flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-text-primary">{item.niche}</h2>
                <p className="text-sm text-text-secondary mt-1">{item.description}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-ghost px-3 py-2" onClick={() => toggleSaved(item.niche)}>
                  <Bookmark size={16} className={saved.includes(item.niche) ? "text-accent" : ""} />
                </button>
                <button type="button" className="btn-ghost px-3 py-2" onClick={() => copyNiche(item, index)}>
                  {copied === index ? <Check size={16} className="text-accent" /> : <Copy size={16} />}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-border-dim px-3 py-1">Market: {item.marketSize}</span>
              <span className="rounded-full border border-border-dim px-3 py-1">Competition: {item.competition}</span>
              <span className="rounded-full border border-border-dim px-3 py-1">Profit: {item.profitPotential}</span>
            </div>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-text-secondary">
              {item.subniches.map((subniche) => (
                <li key={subniche} className="rounded-lg border border-border-dim px-3 py-2">{subniche}</li>
              ))}
            </ul>
            <Link href={`/new?niche=${encodeURIComponent(item.niche)}`} className="btn-secondary inline-flex items-center gap-2 w-fit">
              Create product in this niche
              <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
