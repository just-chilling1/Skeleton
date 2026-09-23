import type { MoneyLink } from "./types";

function legacyId(url: string, label: string, index: number) {
  let hash = 0;
  for (const character of `${url}|${label}|${index}`) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return `legacy-${hash.toString(36)}`;
}

export function normaliseLinks(value: unknown): MoneyLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const raw = item as Record<string, unknown>;
    const url = typeof raw.url === "string" ? raw.url.trim() : "";
    if (!/^https?:\/\//i.test(url)) return [];
    const label = typeof raw.label === "string" && raw.label.trim() ? raw.label.trim() : url;
    const now = new Date().toISOString();
    return [{
      id: typeof raw.id === "string" && raw.id ? raw.id : legacyId(url, label, index),
      label: label.slice(0, 120),
      url: url.slice(0, 2_000),
      niche: typeof raw.niche === "string" ? raw.niche.slice(0, 120) : "",
      notes: typeof raw.notes === "string" ? raw.notes.slice(0, 500) : "",
      ...(typeof raw.imageId === "string" ? { imageId: raw.imageId.slice(0, 120) } : {}),
      ...(typeof raw.network === "string" ? { network: raw.network.slice(0, 80) } : {}),
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
    }];
  });
}

export function validateLinkInput(input: Record<string, unknown>, existing?: MoneyLink) {
  const url = typeof input.url === "string" ? input.url.trim() : existing?.url ?? "";
  if (!/^https?:\/\//i.test(url)) throw new Error("A valid http or https URL is required.");
  try {
    new URL(url);
  } catch {
    throw new Error("A valid http or https URL is required.");
  }
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? (typeof input.id === "string" ? input.id : crypto.randomUUID()),
    label: (typeof input.label === "string" ? input.label.trim() : existing?.label || new URL(url).hostname).slice(0, 120),
    url: url.slice(0, 2_000),
    niche: (typeof input.niche === "string" ? input.niche : existing?.niche || "").slice(0, 120),
    notes: (typeof input.notes === "string" ? input.notes : existing?.notes || "").slice(0, 500),
    ...(typeof input.imageId === "string" ? { imageId: input.imageId.slice(0, 120) } : existing?.imageId ? { imageId: existing.imageId } : {}),
    ...(typeof input.network === "string" ? { network: input.network.slice(0, 80) } : existing?.network ? { network: existing.network } : {}),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  } satisfies MoneyLink;
}
