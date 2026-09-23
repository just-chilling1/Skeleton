export type CommentPackVideo = {
  id: string;
  title: string;
  channel: string;
  description: string;
  thumbnailUrl: string;
  url: string;
  publishedAt: string | null;
  viewCount: number | null;
};

export type CommentPackVariant = {
  id: string;
  label: string;
  text: string;
};

export type CommentPack = {
  id: string;
  user_id?: string;
  title: string;
  niche: string;
  destination_url: string;
  videos: CommentPackVideo[];
  variants: CommentPackVariant[];
  share_slug: string;
  created_at: string;
  updated_at: string;
};

export type CommentPackInput = {
  title?: unknown;
  niche?: unknown;
  destinationUrl?: unknown;
  videos?: unknown;
  variants?: unknown;
};
