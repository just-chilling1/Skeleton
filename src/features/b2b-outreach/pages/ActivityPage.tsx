"use client";

import { useEffect, useState } from "react";
import { Activity, Mail, Plus, Save, UserPlus } from "lucide-react";
import { B2BCard, B2BPage, EmptyState, ErrorMessage, formatDate } from "../components/B2BPrimitives";
import { ACTIVITY_ACTIONS } from "../lib/constants";
import type { ActivityAction, ActivityLog } from "../lib/types";

const icons: Record<ActivityAction, typeof Activity> = {
  lead_allocated: UserPlus,
  email_generated: Mail,
  email_saved: Save,
  offer_created: Plus,
  offer_updated: Plus,
};

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    const query = filter === "all" ? "" : `?action=${encodeURIComponent(filter)}`;
    void fetch(`/api/activity${query}`)
      .then((response) => response.json() as Promise<{ activities?: ActivityLog[]; error?: string }>)
      .then((data) => setActivities(data.activities ?? []))
      .catch(() => setError("Could not load activity."));
  }, [filter]);

  return (
    <B2BPage eyebrow="History" title="Activity" description="Review the outreach actions recorded for your account.">
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title="Event stream">
        <label className="mb-5 block max-w-xs text-sm text-text-secondary">Filter
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="input-base mt-2 w-full">
            <option value="all">All events</option>
            {Object.entries(ACTIVITY_ACTIONS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
          </select>
        </label>
        {activities.length === 0 ? <EmptyState><Activity className="mx-auto mb-3" size={28} />No activity recorded yet.</EmptyState> : <div className="divide-y divide-border-dim">{activities.map((item) => {
          const Icon = icons[item.action] ?? Activity;
          return <div key={item.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"><div className="rounded-lg bg-brand-tint p-2 text-accent"><Icon size={16} /></div><div className="min-w-0 flex-1"><p className="font-medium text-text-primary">{ACTIVITY_ACTIONS[item.action]?.label ?? item.action}</p><p className="mt-1 text-sm text-text-secondary">{item.description}</p></div><time className="shrink-0 text-xs text-text-muted">{formatDate(item.created_at)}</time></div>;
        })}</div>}
      </B2BCard>
    </B2BPage>
  );
}
