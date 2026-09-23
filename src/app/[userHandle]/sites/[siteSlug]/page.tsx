import { notFound } from "next/navigation";
import { HostedSite } from "@/features/blog-builder/public/HostedSite";
import { getPublicSite } from "@/features/blog-builder/lib/public-site";

export default async function HandleSitePage({ params }: { params: Promise<{ userHandle: string; siteSlug: string }> }) {
  const { siteSlug } = await params;
  const result = await getPublicSite(siteSlug);
  if (!result) notFound();
  return <HostedSite site={result.site} posts={result.posts} />;
}

