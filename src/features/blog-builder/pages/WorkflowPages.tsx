"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Loader2, Plus, Rocket, Sparkles, Trash2 } from "lucide-react";
import { brand } from "@/config/brand.config";
import { useBlogBuilder } from "../context/BlogBuilderContext";
import { isValidAffiliateUrl } from "../lib/affiliate-url";
import { buildTopics } from "../lib/seo";
import { THEME_PRESETS } from "../themes";
import type { ArmedLink, BlogPost, BlogSite } from "../types";
import { GenerationProgress } from "@/components/ui/generation-progress";

function Card({ children }: { children: React.ReactNode }) {
  return <section className="card-base flex flex-col gap-4">{children}</section>;
}

function Header({ step, title, body }: { step: string; title: string; body: string }) {
  return <div className="flex flex-col gap-2"><p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">{step}</p><h1 className="brand-font text-2xl text-text-primary sm:text-4xl">{title}</h1><p className="max-w-2xl text-text-secondary">{body}</p></div>;
}

export function TerritoryPage() {
  const router = useRouter();
  const { hobby, territory, setHobby, setTerritory } = useBlogBuilder();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const suggest = async () => {
    if (!hobby.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("/api/blog/suggest-territories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hobby }) });
      const data = await response.json();
      setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : [hobby.trim(), `${hobby.trim()} for beginners`, `best ${hobby.trim()} tools`]);
    } catch {
      setSuggestions([hobby.trim(), `${hobby.trim()} for beginners`, `best ${hobby.trim()} tools`]);
    } finally {
      setLoading(false);
    }
  };
  return <div className="page-stack w-full max-w-3xl">
    <Header step="Step 1" title="Choose a territory" body="Start with a hobby, interest, or audience. The builder uses it to shape your site and article cluster." />
    <Card>
      <label className="text-sm font-semibold text-text-primary" htmlFor="hobby">Topic or interest</label>
      <div className="flex flex-col gap-3 sm:flex-row"><input id="hobby" className="input-base flex-1" value={hobby} onChange={(event) => setHobby(event.target.value)} placeholder="e.g. home gardening" /><button type="button" className="btn-secondary" onClick={() => void suggest()} disabled={loading}>{loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />} Suggest ideas</button></div>
      <GenerationProgress active={loading} label="Suggesting territory ideas..." />
      {suggestions.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{suggestions.map((item) => <button type="button" key={item} onClick={() => setTerritory(item)} className={`rounded-lg border p-3 text-left text-sm ${territory === item ? "border-accent bg-accent/10 text-text-primary" : "border-border-dim text-text-secondary"}`}>{item}</button>)}</div>}
      <input className="input-base" value={territory} onChange={(event) => setTerritory(event.target.value)} placeholder="Specific territory (optional)" />
      <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" disabled={!(territory || hobby).trim()} onClick={() => router.push("/arm-links")}>Continue to links <ArrowRight size={18} /></button>
    </Card>
  </div>;
}

const blankLink = (): ArmedLink => ({ label: "", url: "", network: "affiliate" });

export function ArmLinksPage() {
  const router = useRouter();
  const { armedLinks, selectedLinks, saveLinks, selectLinks } = useBlogBuilder();
  const [draftLinks, setDraftLinks] = useState<ArmedLink[] | null>(null);
  const links = draftLinks ?? (armedLinks.length ? armedLinks : [blankLink()]);
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedLinks.map((link) => link.url)));
  const [error, setError] = useState("");
  const setLinks = (update: (current: ArmedLink[]) => ArmedLink[]) => setDraftLinks(update(links));
  const update = (index: number, patch: Partial<ArmedLink>) => setLinks((current) => current.map((link, itemIndex) => itemIndex === index ? { ...link, ...patch } : link));
  const continueFlow = async () => {
    const picked = links.filter((link) => selected.has(link.url));
    if (!picked.length || picked.some((link) => !isValidAffiliateUrl(link.url))) { setError("Select at least one valid http(s) link."); return; }
    await saveLinks(links);
    selectLinks(picked);
    router.push("/theme");
  };
  return <div className="page-stack w-full max-w-3xl">
    <Header step="Step 2" title="Arm your affiliate links" body="Keep links in your vault and choose which offers belong on this site. Links are normalized before saving." />
    <Card>
      {links.map((link, index) => <div key={`${index}-${link.url}`} className="grid gap-2 rounded-xl border border-border-dim p-3 sm:grid-cols-[1fr_2fr_auto]"><input className="input-base" value={link.label} onChange={(event) => update(index, { label: event.target.value })} placeholder="Offer label" /><input className="input-base" value={link.url} onChange={(event) => update(index, { url: event.target.value })} placeholder="https://example.com/your-link" /><button type="button" aria-label="Remove link" className="text-text-muted hover:text-red-400" onClick={() => setLinks((current) => current.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={18} /></button><label className="flex items-center gap-2 text-xs text-text-secondary sm:col-span-3"><input type="checkbox" checked={selected.has(link.url)} onChange={(event) => setSelected((current) => { const next = new Set(current); if (event.target.checked) next.add(link.url); else next.delete(link.url); return next; })} /> Use this link on the site</label></div>)}
      <button type="button" className="btn-secondary inline-flex items-center gap-2 self-start" onClick={() => setLinks((current) => [...current, blankLink()])}><Plus size={16} /> Add another link</button>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" onClick={() => void continueFlow()}>Continue to theme <ArrowRight size={18} /></button>
    </Card>
  </div>;
}

export function ThemePage() {
  const router = useRouter();
  const { theme, setTheme } = useBlogBuilder();
  return <div className="page-stack w-full max-w-4xl"><Header step="Step 3" title="Choose a theme" body="Pick a visual system for the hosted site. You can change it before publishing." /><div className="grid gap-4 sm:grid-cols-2">{THEME_PRESETS.map((preset) => <button type="button" key={preset.id} onClick={() => setTheme(preset.id)} className={`rounded-2xl border p-5 text-left transition ${theme === preset.id ? "border-accent bg-accent/10" : "border-border-dim bg-panel"}`}><div className="mb-4 h-20 rounded-xl" style={{ background: preset.colors.background, borderBottom: `8px solid ${preset.colors.accent}` }} /><h2 className="font-semibold text-text-primary">{preset.name}</h2><p className="mt-1 text-sm text-text-secondary">{preset.description}</p>{theme === preset.id && <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent"><Check size={14} /> Selected</p>}</button>)}</div><button type="button" className="btn-primary inline-flex items-center justify-center gap-2 max-w-md" onClick={() => router.push("/deploy")}>Continue to deploy <Rocket size={18} /></button></div>;
}

export function DeployPage() {
  const { hobby, territory, theme, selectedLinks, siteId, deployed, markDeployed } = useBlogBuilder();
  const [site, setSite] = useState<BlogSite | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const run = async () => {
    if (running) return;
    if (!selectedLinks.length) { setError("Add and select an affiliate link first."); return; }
    setRunning(true); setError(""); setLog(["Creating hosted site…"]);
    try {
      let activeSite = site;
      if (!activeSite) {
        const response = await fetch("/api/blog/create-site", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hobby: hobby || territory, territory: territory || hobby, theme, armedLinks: selectedLinks }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not create site");
        activeSite = data.site as BlogSite;
        setSite(activeSite);
      }
      if (selectedLinks[0]?.url) {
        setLog((current) => [...current, "Scanning the selected destination…"]);
        const scrape = await fetch("/api/blog/scrape", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: selectedLinks[0].url }) });
        if (!scrape.ok) setLog((current) => [...current, "Destination scan skipped; continuing with the topic brief."]);
      }
      const topics = buildTopics(activeSite.territory || activeSite.hobby);
      const generated: BlogPost[] = [];
      for (const topic of topics) {
        setLog((current) => [...current, `Generating ${topic.title}…`]);
        const response = await fetch("/api/blog/generate-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId: activeSite?.id, topic }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not generate post");
        generated.push(data.post as BlogPost);
        setPosts((current) => [...current.filter((post) => post.id !== data.post.id), data.post]);
      }
      const publish = await fetch("/api/blog/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId: activeSite.id }) });
      if (!publish.ok) throw new Error((await publish.json()).error || "Could not publish site");
      markDeployed(activeSite.id, activeSite.slug);
      setLog((current) => [...current, `Published ${generated.length} articles. Your site is live.`]);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Deploy failed"); } finally { setRunning(false); }
  };
  useEffect(() => { if (siteId && !site) void fetch(`/api/blog/site?siteId=${encodeURIComponent(siteId)}`, { cache: "no-store" }).then((response) => response.json()).then((data) => { if (data.site) setSite(data.site); if (Array.isArray(data.posts)) setPosts(data.posts); }); }, [siteId, site]);
  return <div className="page-stack w-full max-w-4xl"><Header step="Step 4" title="Generate and deploy" body="Create a hosted site, generate a useful article cluster, then publish everything together." /><Card><div className="flex items-center justify-between gap-4"><div><p className="font-semibold text-text-primary">{site?.title || territory || hobby || "Your site"}</p><p className="text-sm text-text-secondary">{posts.length} article{posts.length === 1 ? "" : "s"} ready {deployed ? "· Live" : ""}</p></div><button type="button" className="btn-primary inline-flex items-center gap-2" onClick={() => void run()} disabled={running || deployed}>{running ? <Loader2 className="animate-spin" size={18} /> : <Rocket size={18} />}{deployed ? "Published" : running ? "Building…" : "Build and publish"}</button></div><GenerationProgress active={running} label="Building and publishing your site..." /><div className="rounded-xl bg-black/20 p-4 font-mono text-xs text-text-secondary">{log.length ? log.map((line, index) => <p key={`${line}-${index}`}>&gt; {line}</p>) : <p>&gt; Awaiting deploy command…</p>}</div>{site && <Link className="text-accent underline" href={`/sites/${site.slug}`}>Open public site <ArrowRight className="inline" size={15} /></Link>}{error && <p className="text-sm text-red-400">{error}</p>}</Card></div>;
}

export function AssetLibraryPage() {
  const [sites, setSites] = useState<BlogSite[]>([]);
  useEffect(() => { void fetch("/api/blog/site", { cache: "no-store" }).then((response) => response.json()).then((data) => setSites(Array.isArray(data.sites) ? data.sites : [])); }, []);
  return <div className="page-stack w-full"><Header step="Asset library" title="Your hosted assets" body={`Sites, articles, and link destinations created in ${brand.productName}.`} /><div className="grid gap-4 lg:grid-cols-2">{sites.map((site) => <Card key={site.id}><div className="flex items-start justify-between gap-4"><div><h2 className="font-semibold text-text-primary">{site.title}</h2><p className="text-sm text-text-secondary">{site.territory || site.hobby} · {site.status}</p></div><Link href={`/sites/${site.slug}`} className="text-accent underline">View</Link></div><Link href={`/sites/${site.slug}`} className="text-sm text-text-muted">/sites/{site.slug}</Link></Card>)}{sites.length === 0 && <Card><p className="text-text-secondary">No hosted sites yet. Start at <Link href="/territory" className="text-accent underline">Choose territory</Link>.</p></Card>}</div></div>;
}

export function SalesOfferGeneratorPage() {
  const { territory, selectedLinks } = useBlogBuilder();
  const [copy, setCopy] = useState("");
  const generate = () => setCopy(`Discover a practical ${territory || "topic"} system built for real-world progress. Explore the recommended resources and choose the next step that fits your goals.${selectedLinks[0] ? ` Learn more: ${selectedLinks[0].url}` : ""}`);
  return <div className="page-stack w-full max-w-3xl"><Header step="Asset tool" title="Sales offer generator" body="Draft a neutral, brand-ready offer summary from the current topic and selected destination." /><Card><button type="button" className="btn-primary inline-flex items-center gap-2 self-start" onClick={generate}><Sparkles size={18} /> Generate offer copy</button><textarea className="input-base min-h-40" value={copy} onChange={(event) => setCopy(event.target.value)} placeholder="Generated copy appears here…" /></Card></div>;
}

