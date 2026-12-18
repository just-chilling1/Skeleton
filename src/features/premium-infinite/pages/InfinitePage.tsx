"use client";

import { useState } from "react";
import { Check, FileText, Infinity as InfinityIcon, Loader2 } from "lucide-react";
import { GenerationProgress } from "@/components/ui/generation-progress";

type Result = { title: string; status: "saved" | "failed" };

export default function InfinitePage() {
  const [niche, setNiche] = useState("");
  const [count, setCount] = useState(3);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (!niche.trim()) {
      setError("Enter a niche first.");
      return;
    }
    setBusy(true);
    setError("");
    setResults([]);
    const next: Result[] = [];
    try {
      for (let index = 0; index < count; index += 1) {
        const headlineResponse = await fetch("/api/suggest-headlines", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ niche, previousHeadlines: next.map((item) => item.title) }),
        });
        const headlineData = (await headlineResponse.json()) as { headlines?: string[]; error?: string };
        if (!headlineResponse.ok || !headlineData.headlines?.[0]) {
          throw new Error(headlineData.error ?? "Could not create a headline.");
        }
        const title = headlineData.headlines[index % headlineData.headlines.length]!;
        const articleResponse = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ niche, topic: title, tone: "authoritative", length: "long" }),
        });
        const articleData = (await articleResponse.json()) as {
          fullContent?: string;
          hook?: string;
          cta?: string;
          error?: string;
        };
        if (!articleResponse.ok || !articleData.fullContent) {
          throw new Error(articleData.error ?? "Could not generate an article.");
        }
        const saveResponse = await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            content: articleData.fullContent,
            niche,
            tone: "authoritative",
            length: "long",
            platform: ["linkedin"],
            hook: articleData.hook,
            cta: articleData.cta,
          }),
        });
        if (!saveResponse.ok) throw new Error("Could not save generated article.");
        next.push({ title, status: "saved" });
        setResults([...next]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Batch generation stopped.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
          <InfinityIcon size={15} />
          Infinite articles
        </p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Build a small content queue</h1>
        <p className="mt-3 subtitle">
          Generate sequentially so each article is saved safely. This is a planning aid, not an unattended publisher.
        </p>
      </header>
      <section className="card-base grid gap-5 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
        <label className="block text-sm text-text-secondary">
          Niche
          <input
            className="input-base mt-2 w-full"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="e.g. remote work tools"
          />
        </label>
        <label className="block text-sm text-text-secondary">
          Articles
          <select className="input-base mt-2 w-full" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            <option value={1}>1</option>
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>
        <button type="button" className="btn-primary" onClick={run} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" size={16} /> : <InfinityIcon size={16} />}
          {busy ? `Generating ${results.length}/${count}…` : "Generate batch"}
        </button>
      </section>
      <GenerationProgress
        active={busy}
        label={`Generating articles (${results.length}/${count})...`}
      />
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {results.length ? (
        <section className="card-base">
          <h2 className="text-xl">Saved to portfolio</h2>
          <div className="mt-4 space-y-3">
            {results.map((item, index) => (
              <div className="flex items-center gap-3 rounded-lg border border-border-dim p-3" key={`${item.title}-${index}`}>
                <Check className="text-emerald-400" size={17} />
                <FileText className="text-accent" size={17} />
                <span className="text-sm">{item.title}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
