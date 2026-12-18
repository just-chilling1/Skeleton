"use client";

import { Loader2 } from "lucide-react";
import { useSmoothProgress } from "@/hooks/useSmoothProgress";
import { GenerationTrainingAd, useGenerationTrainingAd } from "./generation-training-ad";

type GenerationProgressProps = {
  label: string;
  active: boolean;
  showBanner?: boolean;
  scrollBannerIntoView?: boolean;
};

/** Spinner + compact free-training banner while an AI generation is running. */
export function GenerationProgress({
  label,
  active,
  showBanner = true,
  scrollBannerIntoView = true,
}: GenerationProgressProps) {
  const progress = useSmoothProgress({ floor: 8, ceiling: 85, running: active, expectedMs: 25_000 });
  const trainingAd = useGenerationTrainingAd(active);
  const showBannerEl = showBanner && trainingAd.showBanner;

  if (!showBannerEl && !active) return null;

  return (
    <div className="flex w-full flex-col gap-4">
      {active ? (
        <div className="rounded-xl border border-border-dim bg-surface/60 p-3 sm:p-4">
          <div className="mb-2.5 flex items-center gap-3">
            <Loader2 size={16} className="shrink-0 animate-spin text-accent" aria-hidden />
            <span className="text-[13px] font-medium text-text-primary sm:text-sm">{label}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full border border-border-dim/30 bg-page">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {showBannerEl ? (
        <GenerationTrainingAd
          show
          bannerKey={trainingAd.bannerKey}
          onDismiss={trainingAd.dismissBanner}
          scrollIntoView={scrollBannerIntoView}
        />
      ) : null}
    </div>
  );
}
