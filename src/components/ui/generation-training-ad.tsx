"use client";

import { useEffect, useRef, useState } from "react";
import { FreeTrainingBanner } from "./free-training-banner";

export const GENERATION_TRAINING_AD_ID = "generation-training-ad";

export function useGenerationTrainingAd(active: boolean) {
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [bannerKey, setBannerKey] = useState(0);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    if (active) {
      setPinned(true);
      setDismissed(false);
      setBannerKey((key) => key + 1);
    }
    wasActiveRef.current = active;
  }, [active]);

  return {
    showBanner: pinned && !dismissed && active,
    bannerKey,
    dismissBanner: () => setDismissed(true),
  };
}

type GenerationTrainingAdProps = {
  show: boolean;
  bannerKey: number;
  onDismiss: () => void;
  scrollIntoView?: boolean;
};

export function GenerationTrainingAd({
  show,
  bannerKey,
  onDismiss,
  scrollIntoView = true,
}: GenerationTrainingAdProps) {
  const scrolledKeyRef = useRef<number | null>(null);

  useEffect(() => {
    if (!show || !scrollIntoView) return;
    if (scrolledKeyRef.current === bannerKey) return;

    const timer = window.setTimeout(() => {
      const el = document.getElementById(GENERATION_TRAINING_AD_ID);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top >= 0 && rect.bottom <= window.innerHeight;
      if (!inView) el.scrollIntoView({ behavior: "smooth", block: "center" });
      scrolledKeyRef.current = bannerKey;
    }, 120);

    return () => window.clearTimeout(timer);
  }, [show, bannerKey, scrollIntoView]);

  if (!show) return null;

  return (
    <div id={GENERATION_TRAINING_AD_ID} className="scroll-mt-24">
      <FreeTrainingBanner key={bannerKey} compact onDismiss={onDismiss} />
    </div>
  );
}
