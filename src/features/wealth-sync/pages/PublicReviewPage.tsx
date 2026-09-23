import Link from "next/link";
import { ArrowRight, Check, Clock3, ShieldCheck, X } from "lucide-react";
import { brand } from "@/config/brand.config";
import { fallbackReview, type ReviewContent } from "@/features/wealth-sync/lib/bridge-content";
import type { PublicBridge } from "@/features/wealth-sync/lib/public-bridge";

interface PublicReviewPageProps {
  bridge: PublicBridge;
}

function reviewContent(bridge: PublicBridge): ReviewContent {
  const fallback = fallbackReview({
    title: bridge.title,
    description: bridge.description ?? "",
    image: bridge.image_url,
  }, bridge.niche ?? undefined);
  const content = bridge.content ?? {};
  return {
    ...fallback,
    ...content,
    article_body: Array.isArray(content.article_body) ? content.article_body as ReviewContent["article_body"] : fallback.article_body,
    pros: Array.isArray(content.pros) ? content.pros.filter((item): item is string => typeof item === "string") : fallback.pros,
    cons: Array.isArray(content.cons) ? content.cons.filter((item): item is string => typeof item === "string") : fallback.cons,
    rating: typeof content.rating === "number" ? content.rating : fallback.rating,
  };
}

export function PublicReviewPage({ bridge }: PublicReviewPageProps) {
  const content = reviewContent(bridge);
  const image = bridge.image_url;
  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="font-heading text-lg font-bold text-slate-900">{brand.productName}</Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <ShieldCheck size={15} className="text-emerald-600" /> Independent review
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 p-8">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt={bridge.title} className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="text-center text-slate-400">
                    <ShieldCheck size={40} className="mx-auto mb-3" />
                    <p className="font-semibold">Offer details available below</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Clock3 size={15} /> 5 minute read</span>
              {bridge.niche ? <span className="rounded-full bg-slate-100 px-3 py-1">{bridge.niche}</span> : null}
            </div>
          </div>

          <section>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Offer review</p>
            <h1 className="font-heading text-4xl font-bold leading-tight md:text-5xl">{bridge.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{content.summary}</p>
            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-heading text-xl font-bold">Our assessment</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{content.verdict}</p>
              <div className="mt-5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>Overall fit</span><span className="text-emerald-700">{content.rating.toFixed(1)} / 10</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${content.rating * 10}%` }} />
              </div>
            </div>
            <a href={bridge.affiliate_url} target="_blank" rel="noopener noreferrer" className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-4 text-center font-bold text-white shadow-lg transition hover:bg-emerald-700">
              Visit the official offer <ArrowRight size={18} />
            </a>
            <p className="mt-3 text-center text-xs text-slate-500">Review the official terms before purchasing.</p>
          </section>
        </div>

        <article className="prose prose-slate mx-auto mt-16 max-w-3xl">
          <p className="border-l-4 border-emerald-500 pl-5 text-xl font-medium italic text-slate-800">{bridge.description}</p>
          {content.article_body.map((section, index) => (
            <section key={`${section.heading}-${index}`} className="mt-10">
              <h2 className="font-heading text-2xl font-bold">{section.heading}</h2>
              <p className="mt-3 leading-8 text-slate-600">{section.content}</p>
              {index === 0 ? (
                <div className="mt-7 rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                  <p className="font-semibold text-slate-800">Want to review the details yourself?</p>
                  <a href={bridge.affiliate_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 font-semibold text-emerald-700 hover:underline">
                    Open the official page <ArrowRight size={16} />
                  </a>
                </div>
              ) : null}
            </section>
          ))}
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-emerald-900"><Check size={19} /> Potential strengths</h2>
              <ul className="mt-4 space-y-2 text-sm text-emerald-950">{content.pros.map((item) => <li key={item}>• {item}</li>)}</ul>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-rose-900"><X size={19} /> Things to consider</h2>
              <ul className="mt-4 space-y-2 text-sm text-rose-950">{content.cons.map((item) => <li key={item}>• {item}</li>)}</ul>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
