import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { DAILY_SEARCH_LIMIT, LEADS_PER_SEARCH, normalizedSearchKey } from "@/features/b2b-outreach/lib/constants";

interface Place {
  title?: string;
  name?: string;
  address?: string | string[];
  website?: string | null;
  url?: string | null;
}

function placeName(place: Place) {
  return (place.title ?? place.name ?? "").trim();
}

function address(place: Place, fallback: string) {
  return Array.isArray(place.address) ? place.address.filter(Boolean).join(", ") || fallback : place.address || fallback;
}

async function fetchPlaces(industry: string, location: string, key: string, count: number, excluded: Set<string>) {
  const query = encodeURIComponent(`${industry} in ${location}`);
  const response = await fetch(`https://api.scraperapi.com/structured/google/mapssearch?api_key=${key}&query=${query}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error("Lead provider request failed");
  const data = (await response.json()) as { results?: Place[] };
  const seen = new Set<string>();
  return (data.results ?? []).filter((place) => {
    const normalized = placeName(place).toLowerCase().replace(/\s+/g, " ");
    if (!normalized || excluded.has(normalized) || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  }).slice(0, count);
}

function derivedEmail(name: string, website?: string | null) {
  try {
    if (website) return `info@${new URL(website.startsWith("http") ? website : `https://${website}`).hostname.replace(/^www\./, "")}`;
  } catch {
    // Use the business name when the provider returns an invalid URL.
  }
  return `info@${name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40) || "business"}.com`;
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const key = process.env.SCRAPER_API_KEY;
  if (!key) return NextResponse.json({ error: "Lead search is not configured on this server yet." }, { status: 503 });
  try {
    const input = (await request.json()) as { industry?: string; location?: string };
    const industry = input.industry?.trim().slice(0, 120) ?? "";
    const location = input.location?.trim().slice(0, 160) ?? "";
    if (!industry || !location) return NextResponse.json({ error: "Industry and location are required." }, { status: 400 });
    const today = new Date().toISOString().slice(0, 10);
    const { data: usage } = await supabase.from("usage_limits").select("*").eq("user_id", user.id).eq("date", today).maybeSingle();
    const searchesUsed = usage?.searches_used ?? 0;
    if (searchesUsed >= DAILY_SEARCH_LIMIT) return NextResponse.json({ error: "Daily search limit reached." }, { status: 429 });
    const keyForSearch = normalizedSearchKey(industry, location);
    const { data: existing } = await supabase.from("searches").select("*").eq("user_id", user.id).eq("normalized_key", keyForSearch).maybeSingle();
    const excluded = new Set<string>();
    if (existing) {
      const { data: previous } = await supabase.from("leads").select("business_name").eq("search_id", existing.id);
      for (const lead of (previous ?? []) as { business_name: string }[]) excluded.add(lead.business_name.toLowerCase().replace(/\s+/g, " "));
    }
    const places = await fetchPlaces(industry, location, key, LEADS_PER_SEARCH, excluded);
    if (places.length === 0) {
      return NextResponse.json({ error: existing ? "No new businesses were found for this search." : "No businesses found. Try another location.", exhausted: Boolean(existing) }, { status: existing ? 200 : 404 });
    }
    const now = new Date().toISOString();
    let search = existing;
    if (search) {
      const { data } = await supabase.from("searches").update({ last_searched_at: now }).eq("id", search.id).eq("user_id", user.id).select("*").single();
      if (data) search = data;
    } else {
      const { data, error } = await supabase.from("searches").insert({ user_id: user.id, industry, location, normalized_key: keyForSearch, is_saved: false }).select("*").single();
      if (error || !data) return NextResponse.json({ error: "Could not record this search." }, { status: 500 });
      search = data;
    }
    const rows = places.map((place) => {
      const name = placeName(place) || "Local business";
      const website = place.website ?? place.url ?? null;
      return { user_id: user.id, search_id: search!.id, business_name: name, website, email: derivedEmail(name, website), location: address(place, location), industry, status: "allocated" as const };
    });
    const { data: leads, error: leadError } = await supabase.from("leads").insert(rows).select("*");
    if (leadError) return NextResponse.json({ error: "Could not save the discovered leads." }, { status: 500 });
    const count = leads?.length ?? rows.length;
    if (usage) await supabase.from("usage_limits").update({ searches_used: searchesUsed + 1, leads_allocated: (usage.leads_allocated ?? 0) + count }).eq("id", usage.id);
    else await supabase.from("usage_limits").insert({ user_id: user.id, date: today, searches_used: 1, leads_allocated: count, emails_generated: 0 });
    await supabase.from("activity_logs").insert({ user_id: user.id, action: "lead_allocated", description: `Found ${count} leads for ${industry} in ${location}`, metadata: { search_id: search.id, count } });
    return NextResponse.json({ leads: leads ?? [], search, allocated: count, remainingSearches: DAILY_SEARCH_LIMIT - searchesUsed - 1 });
  } catch {
    return NextResponse.json({ error: "Could not fetch business data. Please try again." }, { status: 502 });
  }
}
