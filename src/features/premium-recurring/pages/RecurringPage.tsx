"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Filter, Loader2, Repeat2 } from "lucide-react";
import { clsx } from "clsx";
import { PremiumWorkflowShell } from "@/components/premium/PremiumWorkflowShell";
import { PremiumStepsSection } from "@/components/premium/PremiumStepsSection";
import { RECURRING_NICHES } from "@/features/premium-recurring/lib/catalog";

interface ArticleRow {
  id: number;
  niche: string;
  title: string;
  excerpt: string | null;
  angle: string | null;
  body_html: string;
}

export default function RecurringPage() {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [niche, setNiche] = useState("All");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/premium/recurring");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load articles.");
        setArticles(data.articles ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load articles.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(
    () => articles.filter((article) => niche === "All" || article.niche === niche),
    [articles, niche]
  );

  const copyArticle = async (article: ArticleRow) => {
    await navigator.clipboard.writeText(
      article.body_html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    );
    setCopiedId(article.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <PremiumWorkflowShell
      title="Guaranteed High-Ticket Payouts"
      subtitle="Authority articles for recurring-commission niches — preview, copy, and promote with your offer link."
      tip={
        <>
          Tip: Filter by niche, preview a guide, then copy the article for Medium, LinkedIn, or your blog.
          Keep your tracking URL in the CTA.
        </>
      }
    >
      <PremiumStepsSection
        steps={[
          {
            num: "1",
            title: "Browse by niche",
            desc: "Filter the catalog to the market that matches your offer.",
          },
          {
            num: "2",
            title: "Preview a guide",
            desc: "Skim the excerpt and angle before you commit to a piece.",
          },
          {
            num: "3",
            title: "Copy and publish",
            desc: "Copy plain text, paste into your channel, and keep your affiliate CTA intact.",
          },
        ]}
      />

      <div className="glass-card overflow-hidden p-0">
        <div className="border-b border-border-dim p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
              <Repeat2 size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-text-primary">Strengthen your offer</p>
              <p className="mt-0.5 text-sm text-text-secondary">
                Browse authority guides by niche, then copy the ones that fit your funnel.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by niche">
        {RECURRING_NICHES.map((entry) => (
          <button
            key={entry}
            type="button"
            className={clsx(
              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors",
              niche === entry
                ? "border-accent text-accent"
                : "border-border-dim text-text-secondary hover:border-accent/30"
            )}
            onClick={() => setNiche(entry)}
          >
            <Filter size={12} />
            {entry}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {loading ? (
        <div className="flex items-center gap-3 text-text-secondary">
          <Loader2 size={18} className="animate-spin" /> Loading articles...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((article) => (
            <article key={article.id} className="card-base flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-accent">
                <Repeat2 size={14} />
                {article.niche}
              </div>
              <h2 className="text-lg font-semibold text-text-primary">{article.title}</h2>
              <p className="text-sm text-text-secondary">{article.excerpt}</p>
              <button
                type="button"
                className="btn-secondary mt-auto inline-flex w-fit items-center gap-2"
                onClick={() => void copyArticle(article)}
              >
                <Copy size={16} />
                {copiedId === article.id ? "Copied" : "Copy article"}
              </button>
            </article>
          ))}
        </div>
      )}
    </PremiumWorkflowShell>
  );
}
