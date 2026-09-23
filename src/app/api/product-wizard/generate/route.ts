import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { callTextModel, parseJson } from "@/features/article-wizard/lib/ai";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("product-wizard");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { title?: unknown; niche?: unknown };
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
    const niche = typeof body.niche === "string" ? body.niche.trim().slice(0, 120) : "";
    if (!title || !niche) return NextResponse.json({ error: "Title and niche are required." }, { status: 400 });

    const raw = await callTextModel([
      {
        role: "user",
        content: `Create a digital product package for title "${title}" in niche "${niche}". Return JSON only: {"outline":["chapter 1","chapter 2","chapter 3","chapter 4"],"bookContent":"multi-paragraph ebook draft","salesPageHtml":"<section>...</section>"}. Keep salesPageHtml as simple semantic HTML.`,
      },
    ]);
    const parsed = parseJson<{ outline?: string[]; bookContent?: string; salesPageHtml?: string }>(raw);
    const outline = Array.isArray(parsed?.outline) ? parsed.outline.filter((item) => typeof item === "string").slice(0, 12) : [];
    const bookContent = typeof parsed?.bookContent === "string" ? parsed.bookContent : "";
    const salesPageHtml =
      typeof parsed?.salesPageHtml === "string"
        ? parsed.salesPageHtml
        : `<section><h2>${title}</h2><p>A practical ${niche.toLowerCase()} guide with actionable steps.</p><button>Get instant access</button></section>`;

    const baseSlug = slugify(title) || "product";
    const { data: existing } = await supabase.from("product_projects").select("slug").eq("user_id", user.id).like("slug", `${baseSlug}%`);
    const taken = new Set((existing ?? []).map((row) => row.slug as string));
    let slug = baseSlug;
    for (let n = 2; taken.has(slug); n++) slug = `${baseSlug}-${n}`;

    const { data, error } = await supabase
      .from("product_projects")
      .insert({
        user_id: user.id,
        title,
        niche,
        status: "draft",
        outline,
        book_content: bookContent,
        sales_page_html: salesPageHtml,
        slug,
        published: false,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: "Could not save project." }, { status: 500 });
    return NextResponse.json({ project: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate product." }, { status: 502 });
  }
}
