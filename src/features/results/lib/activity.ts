export interface ResultsActivity {
  at: string;
  text: string;
}

export function buildResultsActivity(params: {
  sites: Array<{ id: string; title: string; product_name?: string | null; status?: string | null; created_at?: string }>;
  visits?: Array<{ site_id: string; source?: string | null; created_at: string }>;
  clicks?: Array<{ site_id: string; created_at: string }>;
  pins?: Array<{ site_id: string; batch_id: string; created_at: string }>;
}): ResultsActivity[] {
  const name = (siteId: string) => {
    const site = params.sites.find((item) => item.id === siteId);
    return site?.product_name || site?.title || "your asset";
  };
  const activity: ResultsActivity[] = [];
  for (const visit of params.visits ?? []) {
    activity.push({ at: visit.created_at, text: `${visit.source === "pinterest" ? "Pinterest visitor" : "Visitor"} reached ${name(visit.site_id)}.` });
  }
  for (const click of params.clicks ?? []) {
    activity.push({ at: click.created_at, text: `Affiliate link clicked on ${name(click.site_id)}.` });
  }
  const batches = new Map<string, { siteId: string; count: number; at: string }>();
  for (const pin of params.pins ?? []) {
    const existing = batches.get(pin.batch_id);
    if (existing) {
      existing.count += 1;
      if (pin.created_at > existing.at) existing.at = pin.created_at;
    } else {
      batches.set(pin.batch_id, { siteId: pin.site_id, count: 1, at: pin.created_at });
    }
  }
  for (const batch of batches.values()) {
    activity.push({ at: batch.at, text: `${batch.count} Pinterest pin${batch.count === 1 ? "" : "s"} saved for ${name(batch.siteId)}.` });
  }
  for (const site of params.sites) {
    if (site.created_at) activity.push({ at: site.created_at, text: `${site.status === "live" ? "Money page published" : "Asset activated"}: ${site.product_name || site.title}.` });
  }
  return activity.filter((item) => item.at).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 20);
}
