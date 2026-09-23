export interface ScrapedProduct {
  title: string;
  description: string;
  image: string | null;
}

export interface ReviewContent {
  summary: string;
  product_niche: string;
  article_body: Array<{ heading: string; content: string }>;
  pros: string[];
  cons: string[];
  rating: number;
  verdict: string;
}

const MAX_HTML_LENGTH = 1_000_000;

export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2_048) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function firstMatch(html: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtml(match[1].trim());
  }
  return null;
}

function absoluteUrl(value: string | null, sourceUrl: string): string | null {
  if (!value) return null;
  try {
    const resolved = new URL(value, sourceUrl);
    return resolved.protocol === "http:" || resolved.protocol === "https:"
      ? resolved.toString()
      : null;
  } catch {
    return null;
  }
}

export function titleFromUrl(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const name = hostname.split(".")[0] || "Product";
    return `${name.charAt(0).toUpperCase()}${name.slice(1)} offer`;
  } catch {
    return "Affiliate offer";
  }
}

async function fetchProductHtml(url: string): Promise<string> {
  const scraperKey = process.env.SCRAPERAPI_KEY ?? process.env.SCRAPER_API_KEY;
  if (scraperKey) {
    try {
      const scraperUrl = new URL("https://api.scraperapi.com/");
      scraperUrl.searchParams.set("api_key", scraperKey);
      scraperUrl.searchParams.set("url", url);
      scraperUrl.searchParams.set("render", "true");
      const response = await fetch(scraperUrl, {
        signal: AbortSignal.timeout(15_000),
      });
      if (response.ok) return (await response.text()).slice(0, MAX_HTML_LENGTH);
    } catch {
      // The direct request below is a deliberate no-key fallback.
    }
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; ProductPreview/1.0)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Product page returned ${response.status}`);
  return (await response.text()).slice(0, MAX_HTML_LENGTH);
}

export async function analyzeProductUrl(url: string): Promise<ScrapedProduct> {
  if (!isHttpUrl(url)) throw new Error("Enter a valid http(s) URL.");

  try {
    const html = await fetchProductHtml(url);
    const title =
      firstMatch(html, [
        /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i,
        /<title[^>]*>([^<]+)<\/title>/i,
      ]) ?? titleFromUrl(url);
    const description =
      firstMatch(html, [
        /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i,
      ]) ?? "A product offer worth exploring.";
    const image = absoluteUrl(
      firstMatch(html, [
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
        /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
      ]),
      url
    );

    return {
      title: title.slice(0, 255),
      description: description.slice(0, 1_000),
      image,
    };
  } catch {
    return {
      title: titleFromUrl(url),
      description: "We could not read the page details, but the offer is ready for review.",
      image: null,
    };
  }
}

function cleanJsonResponse(value: string): string {
  return value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
}

export function fallbackReview(product: ScrapedProduct, niche?: string): ReviewContent {
  const category = niche?.trim() || "General";
  return {
    summary: `${product.title} is presented as an option for people exploring ${category.toLowerCase()}. Review the official offer carefully before making a decision.`,
    product_niche: category,
    article_body: [
      {
        heading: `What is ${product.title}?`,
        content: product.description,
      },
      {
        heading: "What to consider",
        content:
          "Compare the offer with your goals, review the terms on the official page, and use the publisher's support resources if you have questions.",
      },
      {
        heading: "Who may benefit",
        content:
          "This offer may suit readers who want a structured starting point and are prepared to evaluate the material at their own pace.",
      },
    ],
    pros: ["Clear starting point", "Self-paced material", "Official support information"],
    cons: ["Results vary", "Terms should be reviewed before purchase"],
    rating: 8.5,
    verdict:
      "The offer is worth a closer look for a relevant audience. Read the official details and decide whether it fits your needs.",
  };
}

export async function generateProductReview(
  url: string,
  product: ScrapedProduct,
  niche?: string
): Promise<ReviewContent> {
  const rapidKey = process.env.RAPIDAPI_KEY;
  if (!rapidKey) return fallbackReview(product, niche);

  const host =
    process.env.RAPIDAPI_HOST_CHATGPT ??
    process.env.RAPIDAPI_HOST ??
    "chatgpt-42.p.rapidapi.com";
  const endpoint = process.env.RAPIDAPI_CHAT_PATH ?? "/gpt4";
  const prompt = `Write a balanced review for this affiliate offer.
URL: ${url}
Title: ${product.title}
Description: ${product.description}
Niche hint: ${niche ?? "General"}

Return only JSON with:
{"summary":"2 sentences","product_niche":"1-3 words","article_body":[{"heading":"...","content":"..."}],"pros":["..."],"cons":["..."],"rating":8.5,"verdict":"..."}
Do not promise earnings, guaranteed outcomes, or facts not supported by the supplied details.`;

  try {
    const response = await fetch(`https://${host}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-key": rapidKey,
        "x-rapidapi-host": host,
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        web_access: false,
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error(`Review provider returned ${response.status}`);
    const data = (await response.json()) as {
      result?: string;
      message?: string;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw =
      data.result ?? data.message ?? data.choices?.[0]?.message?.content ?? "";
    const parsed = JSON.parse(cleanJsonResponse(raw)) as Partial<ReviewContent>;
    return {
      ...fallbackReview(product, parsed.product_niche ?? niche),
      ...parsed,
      article_body:
        Array.isArray(parsed.article_body) && parsed.article_body.length > 0
          ? parsed.article_body
          : fallbackReview(product, niche).article_body,
      pros: Array.isArray(parsed.pros) ? parsed.pros.slice(0, 6) : fallbackReview(product, niche).pros,
      cons: Array.isArray(parsed.cons) ? parsed.cons.slice(0, 6) : fallbackReview(product, niche).cons,
      rating:
        typeof parsed.rating === "number"
          ? Math.min(10, Math.max(0, parsed.rating))
          : fallbackReview(product, niche).rating,
    };
  } catch {
    return fallbackReview(product, niche);
  }
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
  return slug || "offer";
}
