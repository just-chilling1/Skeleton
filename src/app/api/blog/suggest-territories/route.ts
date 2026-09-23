import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("blog-builder");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { hobby?: unknown };
  const hobby = typeof body.hobby === "string" ? body.hobby.trim().slice(0, 100) : "";
  if (!hobby) return NextResponse.json({ error: "hobby is required" }, { status: 400 });
  return NextResponse.json({ suggestions: [hobby, `${hobby} for beginners`, `best ${hobby} tools`, `${hobby} tips and ideas`] });
}

