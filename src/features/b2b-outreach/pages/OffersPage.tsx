"use client";

import { useEffect, useState } from "react";
import { Edit3, ExternalLink, Plus, Sparkles, Trash2, X } from "lucide-react";
import { brand } from "@/config/brand.config";
import { B2BCard, B2BPage, EmptyState, ErrorMessage } from "../components/B2BPrimitives";
import { INDUSTRIES, OFFER_TYPES } from "../lib/constants";
import type { Offer, OfferType } from "../lib/types";

const SERVICES = ["Digital Marketing", "SEO Optimization", "Web Design", "Email Marketing", "Content Creation", "Performance Ads", "Copywriting"];

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [type, setType] = useState<OfferType>("Affiliate Offer");
  const [service, setService] = useState(SERVICES[0]);
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0]);
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  async function loadOffers() {
    const response = await fetch("/api/offers");
    const data = (await response.json()) as { offers?: Offer[]; error?: string };
    if (!response.ok) throw new Error(data.error ?? "Could not load offers.");
    setOffers(data.offers ?? []);
  }

  useEffect(() => {
    void loadOffers().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load offers."));
  }, []);

  function reset() {
    setEditing(null);
    setName("");
    setDescription("");
    setLink("");
    setNotes("");
    setType("Affiliate Offer");
    setError("");
  }

  function editOffer(offer: Offer) {
    setEditing(offer);
    setName(offer.name);
    setDescription(offer.description);
    setLink(offer.link ?? "");
    setNotes(offer.notes ?? "");
    setType(offer.type);
  }

  async function generate() {
    setGenerating(true);
    setError("");
    try {
      const response = await fetch("/api/offers/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, niche: industry, link, type, notes }),
      });
      const data = (await response.json()) as { template?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not generate a template.");
      setDescription(data.template ?? "");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate a template.");
    } finally {
      setGenerating(false);
    }
  }

  async function save() {
    if (!name.trim() || !description.trim()) {
      setError("Name and description are required.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/offers", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing?.id, name, description, link, notes, type }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save the offer.");
      await loadOffers();
      reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the offer.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this offer?")) return;
    const response = await fetch(`/api/offers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) setOffers((current) => current.filter((offer) => offer.id !== id));
    else setError("Could not delete the offer.");
  }

  return (
    <B2BPage
      eyebrow="Outreach library"
      title="Offer Library"
      description={`Save the offers you want to reuse in ${brand.productName} emails. Generate a starting point, edit it, and keep the final copy under your control.`}
    >
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title={editing ? "Edit offer" : "Create an offer"} description="An offer can be a product, service, or partnership proposal.">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-text-secondary">Offer type
            <select value={type} onChange={(event) => setType(event.target.value as OfferType)} className="input-base mt-2 w-full">
              {OFFER_TYPES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-sm text-text-secondary">Offer name
            <input value={name} onChange={(event) => setName(event.target.value)} className="input-base mt-2 w-full" placeholder="e.g. Local SEO starter package" />
          </label>
          {type !== "Affiliate Offer" ? <label className="text-sm text-text-secondary">Target niche
            <select value={industry} onChange={(event) => setIndustry(event.target.value)} className="input-base mt-2 w-full">
              {INDUSTRIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label> : null}
          {type === "Service Offer" ? <label className="text-sm text-text-secondary">Service
            <select value={service} onChange={(event) => setService(event.target.value)} className="input-base mt-2 w-full">
              {SERVICES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label> : null}
          <label className="text-sm text-text-secondary md:col-span-2">Link or website
            <input value={link} onChange={(event) => setLink(event.target.value)} className="input-base mt-2 w-full" placeholder="https://example.com" />
          </label>
          <label className="text-sm text-text-secondary md:col-span-2">Notes and instructions
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="input-base mt-2 min-h-20 w-full" placeholder="Mention a proof point, preferred CTA, or tone." />
          </label>
          <label className="text-sm text-text-secondary md:col-span-2">Offer description or email template
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="input-base mt-2 min-h-36 w-full" placeholder="Describe what the prospect should consider." />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void generate()} disabled={generating} className="btn-secondary">
            <Sparkles size={16} /> {generating ? "Generating…" : "Generate starting copy"}
          </button>
          <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary">
            {editing ? <Edit3 size={16} /> : <Plus size={16} />} {busy ? "Saving…" : editing ? "Update offer" : "Save offer"}
          </button>
          {editing ? <button type="button" onClick={reset} className="btn-ghost"><X size={16} /> Cancel</button> : null}
        </div>
      </B2BCard>
      <B2BCard title={`Saved offers (${offers.length})`} description="Use any saved offer when writing a personalized email.">
        {offers.length === 0 ? <EmptyState>No offers yet. Create the first one above.</EmptyState> : (
          <div className="grid gap-4 md:grid-cols-2">
            {offers.map((offer) => (
              <article key={offer.id} className="rounded-lg border border-border-dim bg-page/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h3 className="font-semibold text-text-primary">{offer.name}</h3><span className="mt-2 inline-flex rounded-full bg-brand-tint px-2 py-1 text-xs text-accent">{offer.type}</span></div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => editOffer(offer)} aria-label={`Edit ${offer.name}`} className="btn-ghost p-2"><Edit3 size={15} /></button>
                    <button type="button" onClick={() => void remove(offer.id)} aria-label={`Delete ${offer.name}`} className="btn-ghost p-2 text-red-300"><Trash2 size={15} /></button>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">{offer.description}</p>
                {offer.link ? <a href={offer.link} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 break-all text-sm text-accent hover:underline"><ExternalLink size={14} />{offer.link}</a> : null}
                {offer.notes ? <p className="mt-3 text-xs italic text-text-muted">{offer.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </B2BCard>
    </B2BPage>
  );
}
