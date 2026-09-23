const PUBLIC_ROUTE_PREFIXES = ["/sites", "/m", "/s", "/review", "/article", "/embed"] as const;

// A user handle can be any single path segment, so keep application
// namespaces out of the /[userHandle]/sites match.
const RESERVED_APP_ROOTS = new Set([
  "dashboard",
  "login",
  "signup",
  "forgot-password",
  "reset-password",
  "onboarding",
  "auth",
  "training",
  "support",
  "search",
  "analysis",
  "radar",
  "replies",
  "scale-training",
  "instant",
  "autopilot",
  "dfy",
  "arm-links",
  "territory",
  "theme",
  "deploy",
  "asset",
  "link-vault",
  "sales-offer-generator",
  "extraction",
  "scanner",
  "create",
  "pages",
  "share",
]);

export function isPublicRoutePath(pathname: string): boolean {
  if (
    pathname === "/_next" ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/api" ||
    pathname.startsWith("/api/")
  ) {
    return true;
  }

  if (
    PUBLIC_ROUTE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }

  // The base /dfy page remains protected; only shareable campaign IDs are public.
  if (/^\/dfy\/[^/]+$/.test(pathname)) {
    return true;
  }

  if (/^\/share\/[^/]+$/.test(pathname)) {
    return true;
  }

  const segments = pathname.split("/").filter(Boolean);
  return (
    segments.length >= 2 &&
    segments[1] === "sites" &&
    !RESERVED_APP_ROOTS.has(segments[0])
  );
}
