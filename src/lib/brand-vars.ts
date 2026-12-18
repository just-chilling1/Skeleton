import { brand } from "@/config/brand.config";

const SKELETON_COLOR_DEFAULTS = {
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#78889E",
  textOnAccent: "#000000",
  border: "#242427",
  glass: "rgba(22, 22, 24, 0.8)",
} as const;

function fontStack(name: string): string {
  const family = name.trim().replace(/['"]/g, "");
  return `'${family}', sans-serif`;
}

function googleFamilyParam(name: string, weights: string): string {
  return `family=${name.trim().replace(/\s+/g, "+")}:wght@${weights}`;
}

/** Google Fonts stylesheet for brand.fonts. Render from the root layout. */
export function getBrandFontStylesheetHref(): string {
  const brandFont = brand.fonts.brand.trim();
  const uiFont = brand.fonts.ui.trim();
  const families =
    brandFont.toLowerCase() === uiFont.toLowerCase()
      ? [googleFamilyParam(uiFont, "400;500;600;700")]
      : [googleFamilyParam(uiFont, "400;500;600;700"), googleFamilyParam(brandFont, "500;600;700")];
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

/** CSS custom properties derived from brand.config — set on <html> in the root layout. */
export function getBrandCssVars(): Record<string, string> {
  const colors = brand.colors;

  return {
    "--bg-page": brand.colors.page,
    "--bg-sidebar": brand.colors.sidebar,
    "--bg-panel": brand.colors.panel,
    "--bg-vault": colors.vault ?? colors.panel,
    "--bg-border": colors.border ?? SKELETON_COLOR_DEFAULTS.border,
    "--bg-glass": colors.glass ?? SKELETON_COLOR_DEFAULTS.glass,
    "--brand-primary": brand.colors.primary,
    "--brand-secondary": brand.colors.secondary,
    "--brand-tint": `${brand.colors.primary}1a`,
    "--promo-accent": brand.colors.promoAccent,
    "--promo-cta": brand.colors.promoCta,
    "--text-primary": colors.text ?? SKELETON_COLOR_DEFAULTS.text,
    "--text-secondary": colors.textSecondary ?? SKELETON_COLOR_DEFAULTS.textSecondary,
    "--text-muted": colors.textMuted ?? SKELETON_COLOR_DEFAULTS.textMuted,
    "--text-on-accent": colors.textOnAccent ?? SKELETON_COLOR_DEFAULTS.textOnAccent,
    "--font-brand": fontStack(brand.fonts.brand),
    "--font-ui": fontStack(brand.fonts.ui),
  };
}

export function getAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

/** Canonical auth callback URL for password reset / email links. */
export function getAuthCallbackUrl(nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  return `${getAppUrl()}/auth/callback?next=${encodeURIComponent(next)}`;
}
