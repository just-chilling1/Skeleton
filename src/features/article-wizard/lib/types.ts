export type ArticleStatus = "draft" | "published";

export type ArticleImage = {
  id: string;
  url: string;
  alt: string;
  position: "top" | "middle" | "bottom";
};

export type SeoMeta = {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle?: string;
  ogDescription?: string;
};

export type Article = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  body?: string;
  niche: string | null;
  affiliate_link: string | null;
  platform: string[];
  tone: string;
  length: string;
  status: ArticleStatus;
  hook: string | null;
  cta: string | null;
  images: ArticleImage[];
  seo_meta: SeoMeta | null;
  slug: string | null;
  published_url: string | null;
  created_at: string;
  updated_at: string;
};

export type GeneratedArticle = {
  hook: string;
  body: string;
  cta: string;
  fullContent: string;
};

export type Snippet = {
  id: string;
  title: string;
  body: string;
  kind: "snippet" | "cta";
  created_at: string;
  updated_at: string;
};
