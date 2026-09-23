"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, ExternalLink, Mail, Search, Users, Zap } from "lucide-react";
import { B2BCard, B2BPage, EmptyState, ErrorMessage } from "../components/B2BPrimitives";
import { LocationAutocomplete } from "../components/LocationAutocomplete";
import { DAILY_SEARCH_LIMIT, INDUSTRIES, LEAD_STATUS } from "../lib/constants";
import type { Lead, Search as SearchRecord } from "../lib/types";

export default function LeadsPage() {
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState<SearchRecord | null>(null);
  const [searchesUsed, setSearchesUsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const remaining = Math.max(0, DAILY_SEARCH_LIMIT - searchesUsed);

  useEffect(() => {
    void fetch("/api/leads?status=allocated")
      .then((response) => response.json() as Promise<{ leads?: Lead[]; searchesUsed?: number }>)
      .then((data) => {
        setLeads(data.leads ?? []);
        setSearchesUsed(data.searchesUsed ?? 0);
      })
      .catch(() => setError("Could not load your leads."));
  }, []);

  async function findLeads() {
    if (!industry || !location.trim()) {
      setError("Choose a business type and enter a location.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/leads/allocate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industry, location: location.trim() }),
      });
      const data = (await response.json()) as { leads?: Lead[]; search?: SearchRecord; remainingSearches?: number; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not find leads.");
      setLeads(data.leads ?? []);
      setSearch(data.search ?? null);
      setSearchesUsed(DAILY_SEARCH_LIMIT - (data.remainingSearches ?? remaining));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not find leads.");
    } finally {
      setLoading(false);
    }
  }

  async function saveSearch() {
    if (!search || search.is_saved) return;
    setSaving(true);
    const response = await fetch("/api/saved-searches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: search.id, isSaved: true }),
    });
    if (response.ok) setSearch({ ...search, is_saved: true });
    else setError("Could not save this search.");
    setSaving(false);
  }

  return (
    <B2BPage eyebrow="Lead finder" title="Find Customers" description="Choose a business type and location, then turn qualified leads into personalized outreach.">
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title="Search settings" description={`${remaining} searches left today.`}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-text-secondary">Business type
            <select value={industry} onChange={(event) => setIndustry(event.target.value)} className="input-base mt-2 w-full">
              <option value="">Choose an industry</option>
              {INDUSTRIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-sm text-text-secondary">Location
            <div className="mt-2"><LocationAutocomplete value={location} onChange={setLocation} /></div>
          </label>
        </div>
        <button type="button" onClick={() => void findLeads()} disabled={loading || remaining === 0} className="btn-primary mt-5">
          <Zap size={16} /> {loading ? "Finding customers…" : "Find my customers"} <ArrowRight size={16} />
        </button>
      </B2BCard>
      <B2BCard title={`Customers found (${leads.length})`} description={search ? `${search.industry} in ${search.location}` : "Your latest search results appear here."}>
        {search ? <button type="button" onClick={() => void saveSearch()} disabled={saving || search.is_saved} className="btn-ghost mb-4 px-0 text-sm text-accent">
          <Bookmark size={15} /> {search.is_saved ? "Saved to Saved Searches" : saving ? "Saving…" : "Save this search"}
        </button> : null}
        {leads.length === 0 ? <EmptyState><Users className="mx-auto mb-3" size={28} />Run a search above to see customer leads.</EmptyState> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border-dim text-xs uppercase tracking-wider text-text-muted"><tr><th className="px-3 py-3">Business</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Location</th><th className="px-3 py-3">Status</th><th className="px-3 py-3" /></tr></thead>
              <tbody>{leads.map((lead) => <tr key={lead.id} className="border-b border-border-dim/60 last:border-0">
                <td className="px-3 py-4"><p className="font-medium text-text-primary">{lead.business_name}</p>{lead.website ? <a href={lead.website} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-accent"><ExternalLink size={11} /> Website</a> : null}</td>
                <td className="px-3 py-4"><a href={`mailto:${lead.email}`} className="inline-flex items-center gap-2 text-accent"><Mail size={14} />{lead.email}</a></td>
                <td className="px-3 py-4 text-text-secondary">{lead.location}</td>
                <td className="px-3 py-4"><span className={`rounded-full px-2 py-1 text-xs ${LEAD_STATUS[lead.status].className}`}>{LEAD_STATUS[lead.status].label}</span></td>
                <td className="px-3 py-4"><a href={`/email-builder?lead=${encodeURIComponent(lead.id)}`} className="btn-secondary whitespace-nowrap px-3 py-2 text-xs">Write email</a></td>
              </tr>)}</tbody>
            </table>
          </div>
        )}
      </B2BCard>
      <p className="flex items-center gap-2 text-xs text-text-muted"><Search size={14} />Repeated searches skip businesses already assigned to you.</p>
    </B2BPage>
  );
}
