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
  productName: process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "App 2",
  storagePrefix: "app_2",
  tagline: "Gentle tools, precise results",
  authTagline: "Welcome back",
  signupTagline: "Create your account",
  logo: {
    type: "icon" as const,
    icon: "Target",
    src: "",
    alt: "App 2 logo",
  },
  colors: {
    primary: "#E11D3A",
    secondary: "#8F0417",
    promoAccent: "#FF4757",
    promoCta: "#E11D3A",
    page: "#FFF8F9",
    sidebar: "#FFFFFF",
    panel: "#FFFFFF",
    authPage: "#FFF1F3",
    text: "#2A0A10",
    textSecondary: "#6B3A43",
    textMuted: "#7A4A53",
    textOnAccent: "#FFFFFF",
    border: "#F3D5DA",
    glass: "rgba(255, 255, 255, 0.8)",
    vault: "#FFFFFF",
  },
  fonts: {
    brand: "Josefin Sans",
    ui: "Figtree",
  },
  get metadata() {
    const name = process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "App 2";
    return {
      title: `${name} | Gentle tools, precise results`,
      description: "A modern, gentle, precise workspace.",
    };
  },
} as const;
