"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { trainingContent } from "@/config/training.config";
import { cn } from "@/lib/cn";

function splitMoneyLine(text: string): [string, string, string] {
  const match = text.match(/\$1,000\s*[–-]\s*\$5,000/);
  if (!match || match.index === undefined) return [text, "", ""];
  return [text.slice(0, match.index), match[0], text.slice(match.index + match[0].length)];
}

type FreeTrainingBannerProps = {
  onDismiss?: () => void;
  /** Shorter layout for AI generation loading states */
  compact?: boolean;
  className?: string;
};

/** Free-training offer — full on dashboard, compact while generations run. */
export function FreeTrainingBanner({ onDismiss, compact = false, className }: FreeTrainingBannerProps) {
  const [visible, setVisible] = useState(true);
  const ad = trainingContent.freeTrainingAd;
  const ctaUrl = trainingContent.externalTrainingUrl;
  const [lead, amount, tail] = splitMoneyLine(ad.headline);

  if (!visible || !ctaUrl) return null;

  const handleDismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <div
      className={cn(
        "relative w-full rounded-xl border border-accent/40 bg-page text-center shadow-brand",
        compact ? "px-4 py-4 sm:px-6 sm:py-5" : "px-5 py-6 sm:px-8 sm:py-8",
        className
      )}
      aria-label="Free training offer"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss offer"
        className={cn(
          "absolute flex items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-brand-tint hover:text-text-primary",
          compact ? "right-2 top-2 h-8 w-8" : "right-3 top-3 h-9 w-9"
        )}
      >
        <X size={compact ? 14 : 16} strokeWidth={1.75} aria-hidden />
      </button>

      <span
        className={cn(
          "inline-block rounded-md bg-error font-bold uppercase tracking-widest text-white",
          compact ? "mb-2 px-2.5 py-0.5 text-[10px] sm:text-xs" : "mb-3 px-3 py-1 text-xs"
        )}
      >
        {ad.badge}
      </span>

      <h3
        className={cn(
          "mx-auto max-w-3xl font-bold uppercase leading-snug text-text-primary",
          compact ? "mb-1.5 text-base sm:text-xl" : "mb-3 text-xl sm:text-2xl md:text-3xl"
        )}
      >
        {lead}
        {amount ? <span className="text-accent">{amount}</span> : null}
        {tail}
      </h3>

      <p
        className={cn(
          "mx-auto max-w-2xl font-medium leading-relaxed text-text-secondary",
          compact ? "mb-3 text-xs sm:text-sm" : "mb-5 text-sm sm:text-base"
        )}
      >
        {ad.body}
      </p>

      <a
        href={ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex items-center justify-center rounded-lg bg-accent font-bold uppercase text-text-on-accent shadow-brand transition-all hover:opacity-90 active:scale-[0.98]",
          compact ? "min-h-11 px-5 py-2.5 text-sm" : "min-h-12 w-full max-w-xl px-8 py-3.5 text-base"
        )}
      >
        {ad.ctaLabel}
      </a>

      <p
        className={cn(
          "font-bold uppercase tracking-wide text-error",
          compact ? "mt-2 text-[10px] sm:text-xs" : "mt-4 text-xs sm:text-sm"
        )}
      >
        {ad.warning}
      </p>
    </div>
  );
}
