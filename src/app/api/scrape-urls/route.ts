import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

const FALLBACK_TARGETS = [
  "https://www.reddit.com/",
  "https://www.quora.com/",
  "https://news.ycombinator.com/",
  "https://dev.to/",
  "https://medium.com/",
  "https://www.indiehackers.com/",
  "https://www.producthunt.com/",
  "https://news.ycombinator.com/newest",
];

function domainOf(value: string): string {
  try {
    return new URL(value).hostname;
  } catch {
    return value;
  }
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("traffic-hub");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { keywords?: unknown; niche?: unknown };
    const keywords = typeof body.keywords === "string" ? body.keywords.trim().slice(0, 120) : "";
    const niche = typeof body.niche === "string" && body.niche.trim() ? body.niche.trim().slice(0, 80) : keywords || "your topic";
    const scraperKey = process.env.SCRAPERAPI_KEY ?? process.env.SCRAPER_API_KEY;
    let urls: string[] = [];

    if (scraperKey) {
      const search = new URL("https://api.scraperapi.com/structured/google/search");
      search.searchParams.set("api_key", scraperKey);
      search.searchParams.set("query", `"${niche}" discussion OR blog`);
      search.searchParams.set("country_code", "us");
      search.searchParams.set("num", "20");
      try {
        const response = await fetch(search, { signal: AbortSignal.timeout(15_000) });
        if (response.ok) {
          const payload = (await response.json()) as {
            organic_results?: Array<{ link?: string; url?: string }>;
          };
          urls = (payload.organic_results ?? [])
            .map((result) => result.link ?? result.url)
            .filter((value): value is string => typeof value === "string" && /^https?:\/\//.test(value))
            .filter((value, index, values) => values.indexOf(value) === index)
            .slice(0, 12);
        }
      } catch {
        // Static targets keep the workspace useful when search is unavailable.
      }
    }

    if (!urls.length) urls = FALLBACK_TARGETS;
    return NextResponse.json({
      success: true,
      urls: urls.slice(0, 12),
      niche,
      domains: urls.slice(0, 12).map(domainOf),
    });
  } catch {
    return NextResponse.json({ error: "Could not find promotion targets." }, { status: 500 });
  }
}
