"use client";

import { Suspense, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { isFeatureEnabled } from "@/config/features.config";
import { SpecialistWelcomePopup } from "@/components/ui/SpecialistWelcomePopup";
import { brand } from "@/config/brand.config";

function EmbedInner() {
  const searchParams = useSearchParams();
  const preview = process.env.NODE_ENV === "development" && searchParams.get("preview") === "1";

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  const notifyParent = useCallback((open: boolean) => {
    try {
      window.parent?.postMessage(
        { type: `${brand.storagePrefix}-specialist-popup`, open },
        "*"
      );
    } catch {
      // The popup remains usable when the host blocks messaging.
    }
  }, []);

  return <SpecialistWelcomePopup forceOpen={preview} onOpenChange={notifyParent} />;
}

export default function SpecialistPopupEmbedPage() {
  if (!isFeatureEnabled("dopamine")) return null;
  return (
    <Suspense fallback={null}>
      <EmbedInner />
    </Suspense>
  );
}
