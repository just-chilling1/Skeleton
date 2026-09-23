import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import PublicCommentPackPage from "@/features/comment-pack/pages/PublicCommentPackPage";
import type { CommentPack } from "@/features/comment-pack/lib/types";

async function getPack(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("comment_packs")
    .select("id,title,niche,destination_url,videos,variants,share_slug,created_at,updated_at")
    .eq("share_slug", slug)
    .eq("is_shared", true)
    .maybeSingle();
  return data as CommentPack | null;
}

export default async function PublicCommentPackRoute({ params }: { params: Promise<{ slug: string }> }) {
  const pack = await getPack((await params).slug);
  if (!pack) notFound();
  return <PublicCommentPackPage pack={pack} />;
}
