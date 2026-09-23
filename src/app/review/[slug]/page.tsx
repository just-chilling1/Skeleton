import { notFound } from "next/navigation";
import { PublicReviewPage } from "@/features/wealth-sync/pages/PublicReviewPage";
import { getPublicBridge } from "@/features/wealth-sync/lib/public-bridge";
import { fallbackReview, type ScrapedProduct } from "@/features/wealth-sync/lib/bridge-content";

interface ReviewRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReviewRoute({ params, searchParams }: ReviewRouteProps) {
  const { slug } = await params;
  const query = await searchParams;
  const bridge = await getPublicBridge(slug);
  if (bridge) return <PublicReviewPage bridge={bridge} />;

  if (slug === "preview" && first(query.title)) {
    const product: ScrapedProduct = {
      title: first(query.title) ?? "Offer preview",
      description: first(query.description) ?? "Preview your shareable offer page before publishing.",
      image: first(query.image) ?? null,
    };
    return (
      <PublicReviewPage
        bridge={{
          ...product,
          image_url: product.image,
          affiliate_url: first(query.url) ?? "https://example.com",
          niche: "Preview",
          content: { ...fallbackReview(product) },
        }}
      />
    );
  }

  notFound();
}
