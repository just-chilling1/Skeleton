import { notFound } from "next/navigation";
import { HostedSite } from "@/features/blog-builder/public/HostedSite";
import { getPublicPost } from "@/features/blog-builder/lib/public-site";

export default async function PublicPostPage({ params }: { params: Promise<{ siteSlug: string; postSlug: string }> }) {
  const { siteSlug, postSlug } = await params;
  const result = await getPublicPost(siteSlug, postSlug);
  if (!result) notFound();
  return <HostedSite site={result.site} posts={[result.post]} />;
}

