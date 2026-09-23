import { notFound } from "next/navigation";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

async function getProject(slug: string) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: "", ...options });
        },
      },
    }
  );

  const { data } = await supabase
    .from("product_projects")
    .select("title, sales_page_html, published")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  return data;
}

export default async function PublicSalesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return (
    <main className="min-h-screen bg-page px-4 py-10">
      <article className="mx-auto max-w-3xl rounded-2xl border border-border-dim bg-panel p-6 sm:p-10">
        <h1 className="brand-font text-3xl text-text-primary mb-6">{project.title}</h1>
        <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: project.sales_page_html }} />
      </article>
    </main>
  );
}
