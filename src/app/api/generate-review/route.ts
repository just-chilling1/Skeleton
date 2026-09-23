import { NextResponse } from "next/server";
import {
  analyzeProductUrl,
  generateProductReview,
  isHttpUrl,
  type ScrapedProduct,
} from "@/features/wealth-sync/lib/bridge-content";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(request: Request) {
  const blocked = featureApiGuard("wealth-sync");
  if (blocked) return blocked;

  try {
    const { user } = await getApiUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = (await request.json()) as {
      url?: unknown;
      niche?: unknown;
      product?: Partial<ScrapedProduct>;
    };
    if (!isHttpUrl(body.url)) {
      return NextResponse.json({ error: "A valid offer URL is required." }, { status: 400 });
    }

    const product: ScrapedProduct =
      typeof body.product?.title === "string" &&
      typeof body.product?.description === "string"
        ? {
            title: body.product.title.slice(0, 255),
            description: body.product.description.slice(0, 1_000),
            image: typeof body.product.image === "string" ? body.product.image : null,
          }
        : await analyzeProductUrl(body.url);
    const content = await generateProductReview(
      body.url,
      product,
      typeof body.niche === "string" ? body.niche : undefined
    );
    return NextResponse.json({ data: content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Review generation failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
