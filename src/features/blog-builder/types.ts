export type LinkNetwork = "affiliate" | "other";

export interface ArmedLink {
  label: string;
  url: string;
  network: LinkNetwork;
}

export interface BlogSite {
  id: string;
  user_id: string;
  hobby: string;
  territory: string | null;
  title: string;
  tagline: string | null;
  slug: string;
  theme: string;
  armed_links: ArmedLink[];
  status: "draft" | "live";
  created_at: string;
}

export interface BlogPost {
  id: string;
  site_id: string;
  title: string;
  slug: string;
  html: string;
  excerpt: string | null;
  meta_description: string | null;
  image_url: string | null;
  image_alt: string | null;
  is_pillar: boolean;
  status: "draft" | "live";
  views: number;
  created_at: string;
}

export interface ClusterTopic {
  title: string;
  slug: string;
  isPillar: boolean;
}

