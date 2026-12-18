"use client";

import { Suspense, useEffect, useState } from "react";
import { Check, Copy, Mail, RefreshCw, Save, Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { B2BCard, B2BPage, ErrorMessage } from "../components/B2BPrimitives";
import { DAILY_EMAIL_LIMIT, EMAIL_TONES } from "../lib/constants";
import type { EmailTone, Lead, Offer } from "../lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

function EmailBuilderContent() {
  const searchParams = useSearchParams();
  const leadFromUrl = searchParams.get("lead") ?? "";
  const [leads, setLeads] = useState<Lead[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [leadId, setLeadId] = useState(leadFromUrl);
  const [offerId, setOfferId] = useState("");
  const [customOffer, setCustomOffer] = useState("");
  const [tone, setTone] = useState<EmailTone>("professional");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [remaining, setRemaining] = useState(DAILY_EMAIL_LIMIT);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.all([
      fetch("/api/leads").then((response) => response.json() as Promise<{ leads?: Lead[] }>),
      fetch("/api/offers").then((response) => response.json() as Promise<{ offers?: Offer[] }>),
    ]).then(([leadData, offerData]) => {
      setLeads(leadData.leads ?? []);
      setOffers(offerData.offers ?? []);
    }).catch(() => setError("Could not load leads and offers."));
  }, []);

  useEffect(() => {
    if (leadFromUrl) setLeadId(leadFromUrl);
  }, [leadFromUrl]);

  async function generate() {
    if (!leadId || (!offerId && !customOffer.trim())) {
      setError("Choose a lead and an offer, or enter a custom offer.");
      return;
    }
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      const response = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, offerId: offerId || null, customOffer: customOffer || null, tone }),
      });
      const data = (await response.json()) as { subject?: string; body?: string; followUp?: string; remainingEmails?: number; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not generate email.");
      setSubject(data.subject ?? "");
      setBody(data.body ?? "");
      setFollowUp(data.followUp ?? "");
      setRemaining(data.remainingEmails ?? Math.max(0, remaining - 1));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate email.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!subject.trim() || !body.trim() || !leadId) {
      setError("Generate an email and choose a lead before saving.");
      return;
    }
    setBusy(true);
    setError("");
    const response = await fetch("/api/emails/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, offerId: offerId || null, subject, body, followUp, tone }),
    });
    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Could not save email.");
    } else {
      setSaved(true);
      await fetch("/api/leads/mark-used", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId }) });
    }
    setBusy(false);
  }

  function copy(value: string, name: string) {
    void navigator.clipboard.writeText(value);
    setCopied(name);
    window.setTimeout(() => setCopied(""), 1600);
  }

  const selectedLead = leads.find((lead) => lead.id === leadId);

  return (
    <B2BPage eyebrow="Outreach writer" title="Email Builder" description="Turn one lead and one offer into a human-sounding email you can review, edit, copy, and save.">
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title="Build your email" description={`${remaining} generations remaining today.`}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-text-secondary">Target lead
            <select value={leadId} onChange={(event) => setLeadId(event.target.value)} className="input-base mt-2 w-full">
              <option value="">Choose a lead</option>
              {leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.business_name} — {lead.email}</option>)}
            </select>
          </label>
          <label className="text-sm text-text-secondary">Saved offer
            <select value={offerId} onChange={(event) => { setOfferId(event.target.value); setCustomOffer(""); }} className="input-base mt-2 w-full">
              <option value="">Use custom offer</option>
              {offers.map((offer) => <option key={offer.id} value={offer.id}>{offer.name}</option>)}
            </select>
          </label>
          {!offerId ? <label className="text-sm text-text-secondary md:col-span-2">Custom offer
            <textarea value={customOffer} onChange={(event) => setCustomOffer(event.target.value)} className="input-base mt-2 min-h-24 w-full" placeholder="What should this business consider?" />
          </label> : null}
          <label className="text-sm text-text-secondary">Tone
            <select value={tone} onChange={(event) => setTone(event.target.value as EmailTone)} className="input-base mt-2 w-full">
              {EMAIL_TONES.map((item) => <option key={item.value} value={item.value}>{item.label} — {item.description}</option>)}
            </select>
          </label>
        </div>
        {selectedLead ? <p className="mt-4 rounded-lg border border-border-dim bg-page/50 p-3 text-sm text-text-secondary"><strong className="text-text-primary">{selectedLead.business_name}</strong> · {selectedLead.industry} · {selectedLead.location}</p> : null}
        <button type="button" onClick={() => void generate()} disabled={busy || remaining <= 0} className="btn-primary mt-5"><Sparkles size={16} /> {busy ? "Working…" : "Generate email"} </button>
        <div className="mt-4">
          <GenerationProgress active={busy} label="Generating your outreach email..." />
        </div>
      </B2BCard>
      {subject || body ? <B2BCard title="Review and edit" description={saved ? "Saved to your email archive." : "Edit anything before copying or saving."}>
        <div className="space-y-4">
          <div><div className="mb-2 flex items-center justify-between"><label className="text-sm text-text-secondary">Subject</label><button type="button" onClick={() => copy(subject, "subject")} className="btn-ghost px-2 py-1 text-xs">{copied === "subject" ? <Check size={13} /> : <Copy size={13} />} {copied === "subject" ? "Copied" : "Copy"}</button></div><input value={subject} onChange={(event) => setSubject(event.target.value)} className="input-base w-full" /></div>
          <div><div className="mb-2 flex items-center justify-between"><label className="text-sm text-text-secondary">Email body</label><button type="button" onClick={() => copy(body, "body")} className="btn-ghost px-2 py-1 text-xs">{copied === "body" ? <Check size={13} /> : <Copy size={13} />} {copied === "body" ? "Copied" : "Copy"}</button></div><textarea value={body} onChange={(event) => setBody(event.target.value)} className="input-base min-h-56 w-full whitespace-pre-wrap" /></div>
          <div><div className="mb-2 flex items-center justify-between"><label className="text-sm text-text-secondary">Follow-up</label><button type="button" onClick={() => copy(followUp, "followUp")} className="btn-ghost px-2 py-1 text-xs">{copied === "followUp" ? <Check size={13} /> : <Copy size={13} />} {copied === "followUp" ? "Copied" : "Copy"}</button></div><textarea value={followUp} onChange={(event) => setFollowUp(event.target.value)} className="input-base min-h-32 w-full" /></div>
          <div className="flex flex-wrap gap-3 border-t border-border-dim pt-4"><button type="button" onClick={() => void generate()} disabled={busy || remaining <= 0} className="btn-secondary"><RefreshCw size={15} /> Regenerate</button><button type="button" onClick={() => void save()} disabled={busy} className="btn-primary"><Save size={15} /> {saved ? "Saved" : "Save email"}</button><button type="button" onClick={() => copy(`To: ${selectedLead?.email ?? ""}\nSubject: ${subject}\n\n${body}`, "all")} className="btn-ghost"><Mail size={15} /> {copied === "all" ? "Copied" : "Copy complete email"}</button></div>
        </div>
      </B2BCard> : null}
    </B2BPage>
  );
}

export default function EmailBuilderPage() {
  return (
    <Suspense fallback={<div className="card-base text-text-secondary">Loading email builder…</div>}>
      <EmailBuilderContent />
    </Suspense>
  );
}
