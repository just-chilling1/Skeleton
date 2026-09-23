import { NextResponse } from "next/server";
import { isFeatureEnabled, type FeatureId } from "@/config/features.config";

export function featureApiGuard(feature: FeatureId) {
  if (!isFeatureEnabled(feature)) {
    return NextResponse.json({ error: "Feature not enabled" }, { status: 404 });
  }
  return null;
}

/** Use when a shared endpoint supports more than one feature module. */
export function featureApiGuardAny(...features: FeatureId[]) {
  if (features.some((feature) => isFeatureEnabled(feature))) return null;
  return NextResponse.json({ error: "Feature not enabled" }, { status: 404 });
}
