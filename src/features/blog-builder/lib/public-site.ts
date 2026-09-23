import { createClient } from "@supabase/supabase-js";
import type { BlogPost, BlogSite } from "../types";

export async function getPublicSite(siteSlug: string): Promise<{ site: BlogSite; posts: BlogPost[] } | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key);
  const { data: site } = await supabase.from("sites").select("*").eq("slug", siteSlug).eq("status", "live").maybeSingle();
  if (!site) return null;
  const { data: posts } = await supabase.from("posts").select("*").eq("site_id", site.id).eq("status", "live").order("is_pillar", { ascending: false }).order("created_at", { ascending: true });
  return { site: site as BlogSite, posts: (posts ?? []) as BlogPost[] };
}

export async function getPublicPost(siteSlug: string, postSlug: string): Promise<{ site: BlogSite; post: BlogPost; posts: BlogPost[] } | null> {
  const result = await getPublicSite(siteSlug);
  if (!result) return null;
  const post = result.posts.find((candidate) => candidate.slug === postSlug);
  return post ? { ...result, post } : null;
}

