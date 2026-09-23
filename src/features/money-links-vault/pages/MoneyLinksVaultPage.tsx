"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link as LinkIcon, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { MoneyLink } from "@/features/money-links-vault/lib/types";

const emptyForm = { label: "", url: "", niche: "", notes: "" };
type LinkForm = typeof emptyForm;

export default function MoneyLinksVaultPage() {
  const [links, setLinks] = useState<MoneyLink[]>([]);
  const [form, setForm] = useState<LinkForm>(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/links")
      .then(async (response) => {
        const data = (await response.json()) as { links?: MoneyLink[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load links.");
        setLinks(data.links ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load links."));
  }, []);

  function startEdit(link: MoneyLink) {
    setEditing(link.id);
    setForm({ label: link.label, url: link.url, niche: link.niche, notes: link.notes });
    setError("");
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function save() {
    setBusy("save");
    setError("");
    try {
      const response = await fetch(editing ? `/api/links?id=${encodeURIComponent(editing)}` : "/api/links", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { links?: MoneyLink[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save link.");
      setLinks(data.links ?? []);
      resetForm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save link.");
    } finally {
      setBusy("");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this saved link?")) return;
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`/api/links?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not delete link.");
      setLinks((current) => current.filter((link) => link.id !== id));
      if (editing === id) resetForm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete link.");
    } finally {
      setBusy("");
    }
  }

  async function copy(link: MoneyLink) {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(link.id);
      window.setTimeout(() => setCopied((current) => current === link.id ? null : current), 1600);
    } catch {
      setError("Could not copy this link. Copy it directly from the card instead.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><LinkIcon size={15} />Money links</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Keep your working links ready</h1>
        <p className="mt-3 subtitle">Save affiliate destinations once, then copy the right link whenever you publish.</p>
      </header>

      <section className="card-base">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl text-text-primary">{editing ? "Edit link" : "Add a link"}</h2>{editing ? <button type="button" className="btn-ghost text-xs" onClick={resetForm}><X size={14} />Cancel</button> : null}</div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-text-secondary">Label<input className="input-base mt-2 w-full" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} placeholder="Primary offer" maxLength={120} /></label>
          <label className="text-sm text-text-secondary">URL<input className="input-base mt-2 w-full" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} placeholder="https://example.com/offer" type="url" required maxLength={2000} /></label>
          <label className="text-sm text-text-secondary">Niche<input className="input-base mt-2 w-full" value={form.niche} onChange={(event) => setForm({ ...form, niche: event.target.value })} placeholder="Optional category" maxLength={120} /></label>
          <label className="text-sm text-text-secondary">Notes<input className="input-base mt-2 w-full" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Where this link is used" maxLength={500} /></label>
        </div>
        <button type="button" className="btn-primary mt-5" onClick={save} disabled={busy !== ""}>{busy === "save" ? <Loader2 size={16} className="animate-spin" /> : editing ? <Check size={16} /> : <Plus size={16} />}{editing ? "Save changes" : "Save link"}</button>
      </section>

      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

      <section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl text-text-primary">Saved links</h2><span className="text-xs text-text-muted">{links.length} saved</span></div>
        {links.length ? <div className="grid gap-4 md:grid-cols-2">{links.map((link) => <article className="card-base flex flex-col gap-4" key={link.id}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-text-primary">{link.label}</h3><a href={link.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-sm text-accent hover:underline">{link.url}</a></div>{link.niche ? <span className="shrink-0 rounded-full border border-border-dim px-2 py-1 text-[11px] text-text-muted">{link.niche}</span> : null}</div>{link.notes ? <p className="text-sm text-text-secondary">{link.notes}</p> : null}<div className="mt-auto flex flex-wrap gap-2"><button type="button" className="btn-primary flex-1 text-xs" onClick={() => copy(link)}>{copied === link.id ? <Check size={14} /> : <Copy size={14} />}{copied === link.id ? "Copied" : "Copy link"}</button><button type="button" className="btn-ghost text-xs" onClick={() => startEdit(link)}><Pencil size={14} />Edit</button><button type="button" className="btn-ghost text-red-300" onClick={() => remove(link.id)} disabled={busy !== ""} aria-label="Delete link">{busy === link.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}</button></div></article>)}</div> : <div className="card-base flex flex-col items-center gap-3 py-12 text-center text-text-muted"><LinkIcon size={30} /><p>No links saved yet. Add your first working destination above.</p></div>}
      </section>
    </div>
  );
}
