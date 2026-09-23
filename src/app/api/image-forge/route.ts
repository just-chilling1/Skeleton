import { NextResponse } from "next/server";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { getApiUser } from "@/lib/api-auth";
import { generateImage } from "@/features/image-forge/lib/generate";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function schemaError(error: { code?: string; message?: string } | null) {
  return error?.code === "42P01" || error?.message?.includes("generated_images");
}

export async function GET() {
  const blocked = featureApiGuard("image-forge");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const { data, error } = await supabase
    .from("generated_images")
    .select("id, prompt, image_url, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) {
    return NextResponse.json(
      { error: schemaError(error) ? "Run the image forge migration first." : "Could not load image library." },
      { status: schemaError(error) ? 503 : 500 }
    );
  }
  return NextResponse.json({ images: data ?? [] });
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("image-forge");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const input = (await request.json().catch(() => ({}))) as { prompt?: unknown };
  const prompt = typeof input.prompt === "string" ? input.prompt.trim().slice(0, 2_800) : "";
  if (!prompt) return NextResponse.json({ error: "Prompt is required." }, { status: 400 });

  try {
    const imageUrl = await generateImage(prompt);
    const { data, error } = await supabase
      .from("generated_images")
      .insert({ user_id: user.id, prompt, image_url: imageUrl })
      .select("id, prompt, image_url, created_at")
      .single();
    if (error || !data) {
      return NextResponse.json(
        { error: schemaError(error) ? "Run the image forge migration first." : "Could not save generated image." },
        { status: schemaError(error) ? 503 : 500 }
      );
    }
    return NextResponse.json({ image: data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not generate image.";
    return NextResponse.json({ error: message }, { status: message.includes("not configured") ? 503 : 502 });
  }
}

export async function DELETE(request: Request) {
  const blocked = featureApiGuard("image-forge");
  if (blocked) return blocked;
  const { supabase, user } = await getApiUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Image id is required." }, { status: 400 });
  const { error } = await supabase.from("generated_images").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete image." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
