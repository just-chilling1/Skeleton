import { brand } from "@/config/brand.config";

const SKELETON_COLOR_DEFAULTS = {
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  textOnAccent: "#000000",
  border: "#242427",
  glass: "rgba(22, 22, 24, 0.8)",
} as const;

/** CSS custom properties derived from brand.config — inject via BrandStyleProvider */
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
  };
}

export function getAppUrl(): string {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
  }
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}
