"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Mail, MapPin, Search, Trash2, Users } from "lucide-react";
import { B2BCard, B2BPage, EmptyState, ErrorMessage, formatDate } from "../components/B2BPrimitives";
import { LEAD_STATUS } from "../lib/constants";
import type { Lead, Search as SearchRecord } from "../lib/types";

type SavedSearch = SearchRecord & { leads: Lead[] };

export default function SavedSearchesPage() {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/saved-searches")
      .then((response) => response.json() as Promise<{ searches?: SavedSearch[]; error?: string }>)
      .then((data) => setSearches(data.searches ?? []))
      .catch(() => setError("Could not load saved searches."));
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Remove this saved search?")) return;
    const response = await fetch(`/api/saved-searches?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) setSearches((current) => current.filter((search) => search.id !== id));
    else setError("Could not remove this search.");
  }

  return (
    <B2BPage eyebrow="Search archive" title="Saved Searches" description="Return to the searches you saved and see every lead discovered for that industry and location.">
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title={`Saved searches (${searches.length})`}>
        {searches.length === 0 ? <EmptyState><Search className="mx-auto mb-3" size={28} />No saved searches yet. Save a search from Find Customers.</EmptyState> : (
          <div className="space-y-3">
            {searches.map((search) => {
              const open = expanded === search.id;
              return <article key={search.id} className="rounded-lg border border-border-dim bg-page/40">
                <div className="flex items-center gap-3 p-4">
                  <button type="button" onClick={() => setExpanded(open ? null : search.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                    <span className="min-w-0"><strong className="block truncate text-text-primary">{search.industry}</strong><span className="mt-1 flex items-center gap-1 text-xs text-text-muted"><MapPin size={12} />{search.location} · {search.leads.length} leads · {formatDate(search.last_searched_at)}</span></span>
                  </button>
                  <button type="button" onClick={() => void remove(search.id)} aria-label={`Remove ${search.industry} search`} className="btn-ghost p-2 text-red-300"><Trash2 size={15} /></button>
                </div>
                {open ? <div className="border-t border-border-dim p-4">{search.leads.length === 0 ? <p className="text-sm text-text-muted">No leads were returned for this search.</p> : <div className="grid gap-3 md:grid-cols-2">{search.leads.map((lead) => <div key={lead.id} className="rounded-lg border border-border-dim p-3"><p className="font-medium text-text-primary">{lead.business_name}</p><a href={`mailto:${lead.email}`} className="mt-2 flex items-center gap-2 text-sm text-accent"><Mail size={13} />{lead.email}</a><div className="mt-2 flex items-center justify-between text-xs text-text-muted"><span>{lead.location}</span><span className={`rounded-full px-2 py-1 ${LEAD_STATUS[lead.status].className}`}>{LEAD_STATUS[lead.status].label}</span></div><a href={`/email-builder?lead=${encodeURIComponent(lead.id)}`} className="btn-secondary mt-3 w-full justify-center px-3 py-2 text-xs">Write email</a></div>)}</div>}</div> : null}
              </article>;
            })}
          </div>
        )}
      </B2BCard>
      <p className="flex items-center gap-2 text-xs text-text-muted"><Users size={14} />Search history is retained for duplicate protection even after you remove a saved search.</p>
    </B2BPage>
  );
}
