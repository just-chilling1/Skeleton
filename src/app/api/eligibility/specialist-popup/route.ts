import { NextResponse } from "next/server";
import {
  evaluateSpecialistEligibility,
  resolveRequestCountry,
} from "@/lib/specialist-popup-eligibility";
import { featureApiGuard } from "@/lib/feature-api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = featureApiGuard("dopamine");
  if (blocked) return blocked;

  return NextResponse.json(
    evaluateSpecialistEligibility(resolveRequestCountry(request), new Date()),
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
