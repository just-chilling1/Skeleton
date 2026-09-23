import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ assetId: string }> }) {
  const blocked = featureApiGuard("money-page");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("sites").select("sales_page_html").eq("id", (await context.params).assetId).eq("user_id", user.id).maybeSingle();
  if (!data?.sales_page_html) return NextResponse.json({ error: "Preview not found." }, { status: 404 });
  return new NextResponse(String(data.sales_page_html), { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
