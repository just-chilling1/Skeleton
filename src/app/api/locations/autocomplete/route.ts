import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

interface PhotonFeature {
  properties?: {
    name?: string;
    state?: string;
    country?: string;
    osm_value?: string;
    osm_key?: string;
  };
}

export async function GET(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ suggestions: [] });
  try {
    const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=en&layer=city&layer=county&layer=state&layer=country`, {
      headers: { Accept: "application/json", "User-Agent": "B2B outreach location search" },
      signal: AbortSignal.timeout(6_000),
    });
    if (!response.ok) return NextResponse.json({ suggestions: [] });
    const data = (await response.json()) as { features?: PhotonFeature[] };
    const seen = new Set<string>();
    const suggestions = (data.features ?? []).flatMap((feature) => {
      const properties = feature.properties;
      if (!properties?.name) return [];
      const label = [properties.name, properties.state, properties.country].filter((part, index, parts) => part && parts.indexOf(part) === index).join(", ");
      const key = label.toLowerCase();
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ label, type: properties.osm_value ?? properties.osm_key ?? "place" }];
    }).slice(0, 6);
    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
