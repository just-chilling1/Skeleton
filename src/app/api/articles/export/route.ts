import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("article-publish");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = (await request.json()) as { id?: unknown };
  if (typeof input.id !== "string") return NextResponse.json({ error: "Article id is required." }, { status: 400 });
  const { data, error } = await supabase.from("articles").select("title,content,seo_meta").eq("id", input.id).eq("user_id", user.id).single();
  if (error || !data) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  const title = String(data.title).replace(/[<>&"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[char] ?? char);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body><article><h1>${title}</h1>${data.content}</article></body></html>`;
  return NextResponse.json({ html, filename: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "article"}.html` });
}
