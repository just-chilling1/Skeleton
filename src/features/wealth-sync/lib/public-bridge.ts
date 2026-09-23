import { createClient } from "@supabase/supabase-js";

export interface PublicBridge {
  title: string;
  description: string | null;
  image_url: string | null;
  affiliate_url: string;
  niche: string | null;
  content: Record<string, unknown> | null;
}

export async function getPublicBridge(slug: string): Promise<PublicBridge | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const db = createClient(url, key, { auth: { persistSession: false } });
  const columns = "title, description, image_url, affiliate_url, niche, content";
  const bySlug = await db.from("bridges").select(columns).eq("slug", slug).eq("status", "live").maybeSingle();
  if (bySlug.data) return bySlug.data as PublicBridge;
  const byPublicSlug = await db
    .from("bridges")
    .select(columns)
    .eq("public_slug", slug)
    .eq("status", "live")
    .maybeSingle();
  return (byPublicSlug.data as PublicBridge | null) ?? null;
}
