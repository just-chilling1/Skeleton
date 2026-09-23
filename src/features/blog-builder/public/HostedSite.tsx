import Link from "next/link";
import { brand } from "@/config/brand.config";
import { sanitizeArticleHtml } from "@/features/article-wizard/lib/ai";
import { getTheme } from "../themes";
import type { BlogPost, BlogSite } from "../types";

export function HostedSite({ site, posts }: { site: BlogSite; posts: BlogPost[] }) {
  const theme = getTheme(site.theme);
  const primaryLink = site.armed_links?.[0]?.url;
  return <div style={{ background: theme.colors.background, color: theme.colors.text }} className="min-h-dvh">
    <header className="border-b px-5 py-6 sm:px-10" style={{ borderColor: `${theme.colors.accent}33` }}>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.colors.accent }}>{brand.productName}</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">{site.title}</h1><p className="mt-1 opacity-70">{site.tagline}</p></div>{primaryLink && <a href={primaryLink} rel="nofollow sponsored" className="rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: theme.colors.accent }}>Explore</a>}</div>
    </header>
    <main className="mx-auto grid max-w-5xl gap-5 px-5 py-10 sm:px-10">
      {posts.length === 0 && <p className="opacity-70">Articles are being prepared.</p>}
      {posts.map((post) => <article key={post.id} className="rounded-2xl border p-6 shadow-sm" style={{ background: theme.colors.surface, borderColor: `${theme.colors.accent}22` }}><p className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: theme.colors.accent }}>{post.is_pillar ? "Featured guide" : "Guide"}</p><h2 className="mt-2 text-xl font-bold">{post.title}</h2>{post.excerpt && <p className="mt-2 opacity-70">{post.excerpt}</p>}<div className="prose mt-5 max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(post.html) }} />{primaryLink && <a href={primaryLink} rel="nofollow sponsored" className="mt-5 inline-block font-semibold underline" style={{ color: theme.colors.accent }}>See recommended resources →</a>}</article>)}
    </main>
    <footer className="mx-auto max-w-5xl px-5 pb-10 text-xs opacity-60 sm:px-10"><Link href={`/sites/${site.slug}`}>{site.title}</Link> · Published with {brand.productName}</footer>
  </div>;
}

