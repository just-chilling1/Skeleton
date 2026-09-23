export const SPECIALIST_TZ = "America/Los_Angeles";
export const SPECIALIST_WINDOW_START_MINUTES = 8 * 60 + 30;
export const SPECIALIST_WINDOW_END_MINUTES = 17 * 60 + 30;

const ELIGIBLE_COUNTRIES = new Set(["US", "CA"]);
const INVALID_COUNTRY_CODES = new Set(["XX", "T1", "ZZ"]);

function normalizeClientIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let ip = raw.trim();
  if (ip.includes(",")) ip = ip.split(",")[0]?.trim() ?? "";
  if (ip.startsWith("[")) {
    const end = ip.indexOf("]");
    if (end > 0) ip = ip.slice(1, end);
  } else if (/^\d+\.\d+\.\d+\.\d+:\d+$/.test(ip)) {
    ip = ip.replace(/:\d+$/, "");
  }
  return ip || null;
}

function isPrivateOrLocalIp(ip: string): boolean {
  if (ip === "::1" || ip === "127.0.0.1" || ip === "0.0.0.0") return true;
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("127.")) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return true;
  const lower = ip.toLowerCase();
  return lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe80:") ||
    lower.startsWith("::ffff:10.") ||
    lower.startsWith("::ffff:192.168.");
}

export function clientIpFromRequest(request: Request): string | null {
  const candidates = [
    request.headers.get("do-connecting-ip"),
    request.headers.get("true-client-ip"),
    request.headers.get("cf-connecting-ip"),
    request.headers.get("x-real-ip"),
    request.headers.get("x-forwarded-for"),
  ];
  for (const raw of candidates) {
    const ip = normalizeClientIp(raw);
    if (ip && !isPrivateOrLocalIp(ip)) return ip;
  }
  return null;
}

export function countryFromIp(ip: string | null | undefined): string | null {
  // Keep this resolver dependency-free for edge/serverless builds. Hosts should
  // provide one of the validated country headers handled above.
  void ip;
  return null;
}

export function resolveRequestCountry(request: Request): string | null {
  const headers = [
    request.headers.get("x-vercel-ip-country"),
    request.headers.get("cf-ipcountry"),
    request.headers.get("cloudfront-viewer-country"),
    request.headers.get("x-country-code"),
  ];
  for (const raw of headers) {
    const country = raw?.trim().toUpperCase();
    if (country && /^[A-Z]{2}$/.test(country) && !INVALID_COUNTRY_CODES.has(country)) return country;
  }

  const fromIp = countryFromIp(clientIpFromRequest(request));
  if (fromIp) return fromIp;

  if (process.env.NODE_ENV === "development") {
    const debug = new URL(request.url).searchParams.get("debugCountry")?.trim().toUpperCase();
    if (debug && /^[A-Z]{2}$/.test(debug) && !INVALID_COUNTRY_CODES.has(debug)) return debug;
  }
  return null;
}

function getPacificParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SPECIALIST_TZ,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  let hour = Number(value("hour"));
  if (hour === 24) hour = 0;
  return { weekday: value("weekday"), hour, minute: Number(value("minute")) };
}

export function isWithinSpecialistHours(date: Date): boolean {
  const { weekday, hour, minute } = getPacificParts(date);
  if (!new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]).has(weekday)) return false;
  const minutes = hour * 60 + minute;
  return Number.isFinite(minutes) &&
    minutes >= SPECIALIST_WINDOW_START_MINUTES &&
    minutes < SPECIALIST_WINDOW_END_MINUTES;
}

export function msUntilSpecialistWindowClose(date: Date): number | null {
  if (!isWithinSpecialistHours(date)) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SPECIALIST_TZ,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? NaN);
  let hour = value("hour");
  if (hour === 24) hour = 0;
  const msIntoMinute = value("second") * 1000 + date.getMilliseconds();
  return (SPECIALIST_WINDOW_END_MINUTES - (hour * 60 + value("minute"))) * 60_000 - msIntoMinute;
}

export function evaluateSpecialistEligibility(
  country: string | null | undefined,
  date = new Date()
) {
  const normalized = country?.trim().toUpperCase() || null;
  const eligible = ELIGIBLE_COUNTRIES.has(normalized ?? "") && isWithinSpecialistHours(date);
  if (!eligible) return { eligible: false, country: normalized };
  const closesInMs = msUntilSpecialistWindowClose(date);
  return { eligible: true, country: normalized, ...(closesInMs != null ? { closesInMs } : {}) };
}
