"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Package, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { brand } from "@/config/brand.config";
import { GenerationProgress } from "@/components/ui/generation-progress";

export default function NewProductPage() {
  const searchParams = useSearchParams();
  const initialNiche = searchParams.get("niche") ?? "";
  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState(initialNiche);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);

  const canSubmit = useMemo(() => title.trim().length > 2 && niche.trim().length > 2, [title, niche]);

  const handleGenerate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/product-wizard/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, niche }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate product.");
      setProjectId(data.project?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-3xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Create a digital product</h1>
        <p className="text-text-secondary mt-2">
          Generate an outline, ebook draft, and sales page for {brand.productName}.
        </p>
      </div>

      <div className="card-base flex flex-col gap-4">
        <label className="text-sm font-medium text-text-primary">Product title</label>
        <input className="input-base w-full" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="7-Day Energy Reset Guide" />

        <label className="text-sm font-medium text-text-primary">Niche</label>
        <input className="input-base w-full" value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Health & fitness" />

        {error ? <p className="text-sm text-red-400">{error}</p> : null}

        <button type="button" className="btn-primary w-fit" disabled={!canSubmit || loading} onClick={handleGenerate}>
          <span className="inline-flex items-center gap-2">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {loading ? "Generating..." : "Generate product"}
          </span>
        </button>
        <GenerationProgress active={loading} label="Generating your product assets..." />
      </div>

      {projectId ? (
        <div className="card-base border-accent/30 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Package className="text-accent" size={20} />
            <span className="font-semibold text-text-primary">Product generated</span>
          </div>
          <p className="text-sm text-text-secondary">Your outline, ebook draft, and sales page are ready to review.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/projects?id=${projectId}`} className="btn-primary inline-flex items-center gap-2">
              Open project
              <ArrowRight size={16} />
            </Link>
            <Link href="/projects" className="btn-secondary inline-flex items-center gap-2">
              View all projects
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
