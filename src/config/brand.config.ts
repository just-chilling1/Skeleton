export interface BrandLogoConfig {
  type: "icon" | "image";
  /** Lucide icon name used when type is "icon" or an image is unavailable. */
  icon?: string;
  /** Public asset path, used when type is "image". */
  src?: string;
  /** Optional alias for integrations that call the image path `image`. */
  image?: string;
  alt?: string;
}

export interface BrandColors {
  primary: string;
  secondary: string;
  promoAccent: string;
  promoCta: string;
  page: string;
  sidebar: string;
  panel: string;
  authPage: string;
  /** Optional semantic overrides; brand-vars supplies skeleton fallbacks. */
  text?: string;
  textSecondary?: string;
  textMuted?: string;
  textOnAccent?: string;
  border?: string;
  glass?: string;
  vault?: string;
}

export interface BrandConfig {
  productName: string;
  storagePrefix: string;
  tagline: string;
  authTagline: string;
  signupTagline: string;
  logo: BrandLogoConfig;
  colors: BrandColors;
  fonts: {
    brand: string;
    ui: string;
  };
  metadata: {
    title: string;
    description: string;
  };
}

export const brand: BrandConfig = {
  /** Software display name — set via NEXT_PUBLIC_PRODUCT_NAME in .env */
  productName: process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "Product Skeleton",
  storagePrefix: "product_skeleton",
  tagline: "Modular App Platform",
  authTagline: "Secure member access",
  signupTagline: "Create your account",
  logo: {
    type: "icon" as const,
    icon: "Target",
    src: "",
    alt: "Product logo",
  },
  colors: {
    primary: "#EAB308",
    secondary: "#6366F1",
    promoAccent: "#0cbda0",
    promoCta: "#FFBA00",
    page: "#0A0A0B",
    sidebar: "#0F0F11",
    panel: "#161618",
    authPage: "#0A0A0B",
    text: "#F8FAFC",
    textSecondary: "#94A3B8",
    textMuted: "#64748B",
    textOnAccent: "#000000",
    border: "#242427",
    glass: "rgba(22, 22, 24, 0.8)",
    vault: "#161618",
  },
  fonts: {
    brand: "Outfit",
    ui: "Inter",
  },
  get metadata() {
    const name = process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "Product Skeleton";
    return {
      title: `${name} | Modular App Platform`,
      description: "A modular skeleton for shipping branded SaaS products.",
    };
  },
} as const;
