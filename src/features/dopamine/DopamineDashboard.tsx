"use client";

import { useEffect, useState } from "react";
import { TrustBar } from "./components/TrustBar";
import { RollingEarningsCounter } from "./components/RollingEarningsCounter";
import { EarningsTestimonials } from "./components/EarningsTestimonials";
import { MilestoneTracker } from "./components/MilestoneTracker";

/**
 * Optional dashboard engagement block when `dopamine` is enabled.
 * Mount below main dashboard content — see app/dashboard/page.tsx.
 */
export function DopamineDashboard() {
  const [activityCount, setActivityCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok || cancelled) return;
        const data = (await response.json()) as { totalSearches?: number };
        if (!cancelled && typeof data.totalSearches === "number") {
          setActivityCount(data.totalSearches);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <TrustBar />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RollingEarningsCounter />
        <MilestoneTracker activityCount={activityCount} />
      </div>
      <EarningsTestimonials />
    </div>
  );
}
