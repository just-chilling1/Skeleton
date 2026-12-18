"use client";

import { useEffect, useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { support } from "@/config/support.config";
import { SupportContactCard } from "@/features/support/components/SupportContactCard";

/** Auth-page floating help panel — same pattern as AI Wealth. */
export function FloatingSupportWidget() {
  const [open, setOpen] = useState(false);
  const { floatingWidget } = support;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={floatingWidget.ariaLabel}
          className="fixed bottom-4 right-4 z-50 flex min-h-11 items-center gap-2 rounded-full border border-border-dim bg-surface px-4 py-2.5 text-sm font-medium text-text-secondary shadow-md transition-colors hover:border-accent/40 hover:text-text-primary sm:bottom-6 sm:right-6"
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
          {floatingWidget.label}
        </button>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={floatingWidget.panelTitle}
          className="fixed bottom-4 right-4 z-50 flex max-h-[min(80vh,640px)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border-dim bg-surface shadow-md sm:bottom-6 sm:right-6"
        >
          <div className="flex items-center justify-between border-b border-border-dim bg-page px-4 py-3">
            <div className="min-w-0">
              <span className="block text-[13px] font-medium text-text-secondary">
                {floatingWidget.panelTitle}
              </span>
              {floatingWidget.panelSubtitle ? (
                <span className="mt-0.5 block text-xs leading-snug text-text-muted">
                  {floatingWidget.panelSubtitle}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support panel"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-brand-tint hover:text-text-primary"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <SupportContactCard embedded />
          </div>
        </div>
      ) : null}
    </>
  );
}
