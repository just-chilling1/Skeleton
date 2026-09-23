"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FolderOpen, Globe, Copy, Check, Loader2 } from "lucide-react";
import type { ProductProject } from "@/features/product-wizard/lib/types";

export default function ProjectsPage() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id");
  const [projects, setProjects] = useState<ProductProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const active = useMemo(
    () => projects.find((project) => project.id === selectedId) ?? projects[0] ?? null,
    [projects, selectedId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/product-wizard/projects");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load projects.");
        if (!cancelled) setProjects(data.projects ?? []);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load projects.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const publish = async () => {
    if (!active) return;
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch("/api/product-wizard/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active.id, published: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not publish project.");
      setProjects((current) => current.map((project) => (project.id === active.id ? data.project : project)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish project.");
    } finally {
      setPublishing(false);
    }
  };

  const copySalesPage = async () => {
    if (!active?.sales_page_html) return;
    await navigator.clipboard.writeText(active.sales_page_html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-text-secondary">
        <Loader2 size={18} className="animate-spin" />
        Loading projects...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Product projects</h1>
          <p className="text-text-secondary mt-2">Review drafts, publish sales pages, and copy launch assets.</p>
        </div>
        <Link href="/new" className="btn-primary">New product</Link>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      {projects.length === 0 ? (
        <div className="card-base text-text-secondary">No projects yet. Create your first digital product to get started.</div>
      ) : (
        <div className="grid lg:grid-cols-[260px_1fr] gap-6">
          <div className="flex flex-col gap-2">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects?id=${project.id}`}
                className={`rounded-lg border px-4 py-3 text-sm transition-colors ${
                  active?.id === project.id ? "border-accent/40 bg-accent/5 text-text-primary" : "border-border-dim text-text-secondary hover:bg-white/5"
                }`}
              >
                <div className="font-medium">{project.title}</div>
                <div className="text-xs mt-1">{project.niche}</div>
              </Link>
            ))}
          </div>

          {active ? (
            <div className="flex flex-col gap-4">
              <div className="card-base flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <FolderOpen className="text-accent" size={18} />
                  <h2 className="text-lg font-semibold text-text-primary">{active.title}</h2>
                </div>
                <p className="text-sm text-text-secondary">Status: {active.published ? "Published" : "Draft"}</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="btn-primary" disabled={publishing || active.published} onClick={publish}>
                    {publishing ? "Publishing..." : active.published ? "Published" : "Publish sales page"}
                  </button>
                  {active.published ? (
                    <Link href={`/s/${active.slug}`} className="btn-secondary inline-flex items-center gap-2">
                      <Globe size={16} />
                      View public page
                    </Link>
                  ) : null}
                  <button type="button" className="btn-ghost inline-flex items-center gap-2" onClick={copySalesPage}>
                    {copied ? <Check size={16} className="text-accent" /> : <Copy size={16} />}
                    Copy sales HTML
                  </button>
                </div>
              </div>

              <div className="card-base">
                <h3 className="font-semibold text-text-primary mb-3">Outline</h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-text-secondary">
                  {(active.outline ?? []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className="card-base">
                <h3 className="font-semibold text-text-primary mb-3">Ebook draft</h3>
                <pre className="whitespace-pre-wrap text-sm text-text-secondary">{active.book_content}</pre>
              </div>

              <div className="card-base">
                <h3 className="font-semibold text-text-primary mb-3">Sales page preview</h3>
                <div className="rounded-lg border border-border-dim bg-white/5 p-4 prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: active.sales_page_html }} />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
