export function normalizeAffiliateUrl(value: string): string {
  const raw = value.trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

export function isValidAffiliateUrl(value: string): boolean {
  try {
    const parsed = new URL(normalizeAffiliateUrl(value));
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function cleanAffiliateLinks<T extends { url: string }>(links: T[]): T[] {
  const seen = new Set<string>();
  return links
    .map((link) => ({ ...link, url: normalizeAffiliateUrl(link.url) }))
    .filter((link) => {
      if (!isValidAffiliateUrl(link.url) || seen.has(link.url)) return false;
      seen.add(link.url);
      return true;
    });
}

