import { NextResponse } from "next/server";
import { brand } from "@/config/brand.config";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

const RAPIDAPI_HOST = "chatgpt-42.p.rapidapi.com";

function fallback(type: string, niche: string, link: string, notes: string) {
  const offerLink = link || "[your link]";
  const context = notes ? `\n\nA useful detail to consider: ${notes}` : "";
  if (type === "Partnership") {
    return `<p>Hello,</p><p>I have been following the work businesses in ${niche || "your industry"} are doing and wanted to explore whether there may be a practical way for our teams to collaborate.</p><p>We help with a focused solution that could complement your current work. You can learn more here: <a href="${offerLink}">Learn more</a>.</p><p>Would you be open to a short introductory conversation?</p><p>Best,<br>[Your Name]</p>${context}`;
  }
  return `<p>Hello,</p><p>I am reaching out because I believe this ${type === "Service Offer" ? "service" : "resource"} could be useful for a business like yours in ${niche || "your industry"}.</p><p>You can review the details here: <a href="${offerLink}">View the details</a>.</p><p>Would you be open to a brief conversation to see whether it is a fit?</p><p>Best,<br>[Your Name]</p>${context}`;
}

export async function POST(request: Request) {
  const blocked = featureApiGuard("b2b-outreach");
  if (blocked) return blocked;
  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = (await request.json()) as { service?: string; niche?: string; link?: string; type?: string; notes?: string };
    const service = input.service?.trim() ?? "";
    const niche = input.niche?.trim() ?? "";
    const link = input.link?.trim() ?? "";
    const type = input.type?.trim() ?? "Affiliate Offer";
    const notes = input.notes?.trim() ?? "";
    let template = "";
    const key = process.env.RAPIDAPI_KEY;
    if (key) {
      const prompt = `Create a professional B2B outreach email body for ${brand.productName}. Type: ${type}. Service: ${service || "not specified"}. Target niche: ${niche || "general business"}. Link: ${link || "[your link]"}. Notes: ${notes || "none"}. Return only HTML email body with paragraphs and one short link.`;
      const response = await fetch(`https://${RAPIDAPI_HOST}/gpt4`, {
        method: "POST",
        headers: { "x-rapidapi-key": key, "x-rapidapi-host": RAPIDAPI_HOST, "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }], web_access: false }),
      });
      if (response.ok) {
        const data = (await response.json()) as { result?: string; answer?: string; choices?: { message?: { content?: string } }[] };
        template = data.result ?? data.answer ?? data.choices?.[0]?.message?.content ?? "";
      }
    }
    return NextResponse.json({ template: template.trim() || fallback(type, niche, link, notes) });
  } catch {
    return NextResponse.json({ error: "Could not generate offer copy." }, { status: 500 });
  }
}
