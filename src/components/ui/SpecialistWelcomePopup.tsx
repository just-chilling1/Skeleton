"use client";

import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Clock3, Phone, ShieldCheck, TrendingUp, X } from "lucide-react";
import { brand } from "@/config/brand.config";

const DISMISS_KEY = `${brand.storagePrefix}_specialist_popup_dismissed`;
const COUNTDOWN_MS = 10 * 60 * 1000;
const BENEFITS = [
  { icon: Clock3, text: "Start with a clear, practical plan" },
  { icon: TrendingUp, text: "Build momentum from day one" },
  { icon: CheckCircle2, text: "Get answers while you set up" },
] as const;

type EligibilityResponse = {
  eligible: boolean;
  closesInMs?: number;
};

type SpecialistWelcomePopupProps = {
  forceOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function subscribeNoop() {
  return () => {};
}

function useIsClient() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function trackEvent(event: "cta_call_click" | "popup_open") {
  try {
    const body = JSON.stringify({ event });
    const sent = navigator.sendBeacon?.(
      "/api/track/specialist-popup",
      new Blob([body], { type: "text/plain" })
    );
    if (!sent) {
      fetch("/api/track/specialist-popup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Analytics must never block the CTA.
  }
}

export function SpecialistWelcomePopup({
  forceOpen = false,
  onOpenChange,
}: SpecialistWelcomePopupProps) {
  const titleId = useId();
  const isClient = useIsClient();
  const reduceMotion = useReducedMotion();
  const [eligibleOpen, setEligibleOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [remainingMs, setRemainingMs] = useState(COUNTDOWN_MS);
  const [windowClosesInMs, setWindowClosesInMs] = useState<number | null>(null);
  const displayPhone = process.env.NEXT_PUBLIC_SPECIALIST_POPUP_PHONE_DISPLAY?.trim();
  const phoneHref = process.env.NEXT_PUBLIC_SPECIALIST_POPUP_PHONE_TEL?.trim();
  const canForceOpen = process.env.NODE_ENV === "development" && forceOpen;
  const open = Boolean(displayPhone && phoneHref) && !dismissed && (canForceOpen || eligibleOpen);

  useEffect(() => onOpenChange?.(open), [onOpenChange, open]);

  useEffect(() => {
    if (!isClient || canForceOpen || !displayPhone || !phoneHref) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Continue with the server-side eligibility gate.
    }

    const controller = new AbortController();
    let cancelled = false;
    fetch("/api/eligibility/specialist-popup", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok || cancelled) return;
        const data = (await response.json()) as EligibilityResponse;
        if (cancelled || !data.eligible) return;
        setWindowClosesInMs(typeof data.closesInMs === "number" ? data.closesInMs : null);
        setRemainingMs(COUNTDOWN_MS);
        setEligibleOpen(true);
        trackEvent("popup_open");
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [canForceOpen, displayPhone, isClient, phoneHref]);

  useEffect(() => {
    if (!eligibleOpen || canForceOpen || windowClosesInMs == null) return;
    const timer = window.setTimeout(() => setEligibleOpen(false), Math.max(0, windowClosesInMs));
    return () => window.clearTimeout(timer);
  }, [canForceOpen, eligibleOpen, windowClosesInMs]);

  useEffect(() => {
    if (!open) return;
    const startedAt = Date.now();
    const tick = () => setRemainingMs(Math.max(0, COUNTDOWN_MS - (Date.now() - startedAt)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [open]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    if (!canForceOpen) {
      try {
        sessionStorage.setItem(DISMISS_KEY, "1");
      } catch {
        // Ignore unavailable browser storage.
      }
    }
  }, [canForceOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const scrollY = window.scrollY;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dismiss, open]);

  if (!isClient || !open || !displayPhone || !phoneHref) return null;

  const seconds = Math.ceil(remainingMs / 1000);
  const countdown = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const progress = (remainingMs / COUNTDOWN_MS) * 100;

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4">
        <motion.button
          type="button"
          aria-label="Close specialist offer"
          className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          onClick={dismiss}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="relative z-10 w-full max-w-2xl overflow-hidden rounded-t-3xl border border-border-dim bg-surface shadow-2xl sm:rounded-3xl"
          initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
        >
          <div className="flex items-center justify-between border-b border-border-dim/50 px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-text-on-accent">
              <ShieldCheck size={19} />
            </div>
            <button type="button" onClick={dismiss} aria-label="Close" className="rounded-full p-2 text-text-muted hover:bg-brand-tint hover:text-text-primary">
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-6 px-6 py-6 sm:grid-cols-2 sm:px-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">Welcome to {brand.productName}</p>
              <h2 id={titleId} className="mt-2 text-3xl font-black tracking-tight text-text-primary">Get set up faster.</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                A dedicated setup specialist can help you skip common mistakes and turn your first workflow into a repeatable routine.
              </p>
              <div className="mt-5 space-y-3">
                {BENEFITS.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-sm font-semibold text-text-primary">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                      <Icon size={16} />
                    </span>
                    {text}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-end">
              <div className="rounded-2xl border border-border-dim bg-page/60 p-4">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <span>Offer window</span>
                  <span className="text-red-400">{countdown}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-red-500/10">
                  <div className="h-full rounded-full bg-red-500 transition-[width] duration-300" style={{ width: `${progress}%` }} />
                </div>
                <a
                  href={phoneHref}
                  onClick={() => trackEvent("cta_call_click")}
                  className="btn-primary mt-5 flex min-h-14 w-full items-center justify-center gap-3"
                >
                  <Phone size={19} />
                  <span className="flex flex-col items-start leading-none">
                    <span className="text-[10px] uppercase tracking-wider">Call your specialist</span>
                    <span className="mt-1 text-lg font-black tabular-nums">{displayPhone}</span>
                  </span>
                </a>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-text-muted">
                  Call while this window is open to complete your setup.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
