import { notFound } from "next/navigation";
import { getPublicMoneyPage, recordMoneyPageVisit } from "@/features/money-page/lib/public";

export const dynamic = "force-dynamic";

export default async function PublicMoneyPageRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pin?: string; src?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const page = await getPublicMoneyPage(slug);
  if (!page?.sales_page_html) notFound();
  await recordMoneyPageVisit(page, query.pin || null, query.src || null);
  return <div dangerouslySetInnerHTML={{ __html: page.sales_page_html }} />;
}
