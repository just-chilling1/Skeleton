"use client";

import { useEffect, useState } from "react";
import { Check, Copy, FileText, Loader2, Sparkles, Zap } from "lucide-react";
import type { Article } from "@/features/article-wizard/lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

type Post = { hook: string; body: string; cta: string; angle: string };

export default function TenXPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [articleId, setArticleId] = useState("");
  const [link, setLink] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/articles")
      .then((response) => response.json())
      .then((data: { articles?: Article[] }) => setArticles(data.articles ?? []))
      .catch(() => setError("Could not load articles."));
  }, []);

  const article = articles.find((item) => item.id === articleId);

  async function generate() {
    if (!article && !link.trim()) {
      setError("Choose an article or add a link.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/generate-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: article?.title, content: article?.content, link }),
      });
      const data = (await response.json()) as { posts?: Post[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not generate posts.");
      setPosts(data.posts ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate posts.");
    } finally {
      setBusy(false);
    }
  }

  async function copyPost(post: Post, key: string) {
    await navigator.clipboard.writeText([post.hook, post.body, post.cta].filter(Boolean).join("\n\n"));
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1500);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
          <Zap size={15} />
          10x social variants
        </p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">One article, ten useful angles</h1>
        <p className="mt-3 subtitle">Create platform-ready variants, then review and post them manually.</p>
      </header>
      <section className="card-base space-y-5">
        <label className="block text-sm text-text-secondary">
          Source article
          <select className="input-base mt-2 w-full" value={articleId} onChange={(e) => setArticleId(e.target.value)}>
            <option value="">Choose an article</option>
            {articles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-text-secondary">
          Optional promotional URL
          <input
            className="input-base mt-2 w-full"
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://your-site.example/offer"
          />
        </label>
        <button type="button" className="btn-primary w-fit" onClick={generate} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
          {busy ? "Generating…" : "Generate 10 variants"}
        </button>
        <GenerationProgress active={busy} label="Generating social variants..." />
      </section>
      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}
      {posts.length ? (
        <section className="space-y-4">
          <h2 className="text-xl">Your variants</h2>
          {posts.map((post, index) => (
            <article className="card-base" key={`${post.angle}-${index}`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-semibold">
                  <FileText size={16} className="text-accent" />
                  {index + 1}. {post.angle}
                </h3>
                <button type="button" className="btn-ghost text-sm" onClick={() => copyPost(post, String(index))}>
                  {copied === String(index) ? <Check size={15} /> : <Copy size={15} />}
                  {copied === String(index) ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-text-secondary">
                <p className="font-semibold text-text-primary">{post.hook}</p>
                <p>{post.body}</p>
                <p className="text-accent">{post.cta}</p>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  );
}
