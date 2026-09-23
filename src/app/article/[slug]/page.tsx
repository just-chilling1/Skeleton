import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { brand } from "@/config/brand.config";
import { sanitizeArticleHtml } from "@/features/article-wizard/lib/ai";

/* eslint-disable @next/next/no-img-element */
type PublicArticle = {
  title: string;
  content: string;
  niche: string | null;
  seo_meta: { metaDescription?: string } | null;
  images: Array<{ url?: string; alt?: string }> | null;
  published_at: string | null;
};

async function getArticle(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key);
  const { data } = await supabase.from("articles").select("title,content,niche,seo_meta,images,published_at").eq("slug", slug).eq("status", "published").maybeSingle();
  return data as PublicArticle | null;
}

export default async function PublicArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const hero = article.images?.[0];
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">{brand.productName} · {article.niche ?? "Guide"}</p>
        <h1 className="mt-3 font-heading text-3xl font-bold leading-tight sm:text-5xl">{article.title}</h1>
        {article.seo_meta?.metaDescription ? <p className="mt-4 text-lg text-slate-600">{article.seo_meta.metaDescription}</p> : null}
        {hero?.url ? <img src={hero.url} alt={hero.alt ?? article.title} className="mt-8 max-h-96 w-full rounded-xl object-cover" /> : null}
        <div className="prose prose-slate mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(article.content) }} />
        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500">Published with {brand.productName}.</p>
      </article>
    </main>
  );
}
