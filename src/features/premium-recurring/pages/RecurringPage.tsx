"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Filter, Loader2, Repeat2 } from "lucide-react";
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
    await navigator.clipboard.writeText(article.body_html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    setCopiedId(article.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col gap-8 max-w-5xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Recurring offers</h1>
        <p className="text-text-secondary mt-2">Browse ready-to-publish authority articles for recurring-commission niches.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {RECURRING_NICHES.map((entry) => (
          <button key={entry} type="button" className={`rounded-full border px-3 py-1 text-xs ${niche === entry ? "border-accent text-accent" : "border-border-dim text-text-secondary"}`} onClick={() => setNiche(entry)}>
            <span className="inline-flex items-center gap-1"><Filter size={12} />{entry}</span>
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {loading ? (
        <div className="flex items-center gap-3 text-text-secondary"><Loader2 size={18} className="animate-spin" /> Loading articles...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((article) => (
            <article key={article.id} className="card-base flex flex-col gap-3">
              <div className="flex items-center gap-2 text-accent text-xs uppercase tracking-wide">
                <Repeat2 size={14} />
                {article.niche}
              </div>
              <h2 className="text-lg font-semibold text-text-primary">{article.title}</h2>
              <p className="text-sm text-text-secondary">{article.excerpt}</p>
              <button type="button" className="btn-secondary mt-auto inline-flex items-center gap-2 w-fit" onClick={() => copyArticle(article)}>
                <Copy size={16} />
                {copiedId === article.id ? "Copied" : "Copy article"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
