"use client";

import { motion } from "framer-motion";
import { ExternalLink, Play } from "lucide-react";
import type { PromoSlot } from "@/config/promos.config";
import { getNavIcon } from "@/lib/nav-icons";
import { brand } from "@/config/brand.config";

interface PromoSlotRendererProps {
  slot: PromoSlot;
  onClose?: () => void;
}

export function PromoSlotRenderer({ slot, onClose }: PromoSlotRendererProps) {
  const { template, content } = slot;
  const Icon = content.icon ? getNavIcon(content.icon) : null;
  const bodies = Array.isArray(content.body) ? content.body : content.body ? [content.body] : [];

  if (template === "horizontal-banner") {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full pt-2 sm:pt-4 pb-4 -mt-2 sm:-mt-4 group mb-4 sm:mb-6"
      >
        <div
          className="relative overflow-hidden rounded-xl p-4 sm:p-6 lg:p-7 shadow-lg"
          style={{ backgroundColor: brand.colors.promoAccent }}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 relative z-10 w-full max-w-5xl">
            {Icon && (
              <div className="hidden md:flex relative shrink-0">
                <Icon size={56} className="text-white" strokeWidth={1.5} />
              </div>
            )}
            <div className="flex flex-col gap-3 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {content.headline}
              </h2>
              {bodies.length > 0 && (
                <div className="text-white/95 text-[15px] space-y-1.5 leading-relaxed font-medium">
                  {bodies.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              {content.ctaLabel && content.ctaUrl && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => window.open(content.ctaUrl, "_blank")}
                    className="hover:opacity-90 transition-opacity text-black font-bold px-4 sm:px-6 py-2.5 rounded-md shadow-sm text-sm sm:text-[15px] w-full sm:w-auto"
                    style={{ backgroundColor: brand.colors.promoCta }}
                  >
                    {content.ctaLabel}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (template === "footer-card") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex flex-col gap-4 px-4 sm:px-6 py-4 sm:py-5 rounded-[14px] border border-white/5 bg-page transition-all duration-300 w-full mt-6 sm:mt-8 shrink-0"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            {Icon && (
              <div className="w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 border border-accent/30 bg-accent/5">
                <Icon size={24} strokeWidth={1.5} className="text-accent" />
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              <h3 className="text-[17px] font-bold text-white tracking-tight">
                {content.title ?? content.headline}
              </h3>
              {content.subtitle && (
                <p className="text-text-muted text-[14px]">{content.subtitle}</p>
              )}
            </div>
          </div>
          {content.ctaLabel && content.ctaUrl && (
            <a
              href={content.ctaUrl}
              className="bg-accent hover:opacity-90 transition-colors rounded-full h-[42px] px-6 sm:px-7 w-full sm:w-auto text-text-on-accent font-bold text-[14px] flex items-center justify-center shrink-0"
            >
              {content.ctaLabel}
            </a>
          )}
        </div>
        {content.stats && content.stats.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/5">
            {content.stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[10px] text-text-muted">
                <span>
                  {stat.text}
                  {stat.highlight && (
                    <>
                      {" "}
                      <strong className="text-green-400">{stat.highlight}</strong>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  if (template === "sidebar-card") {
    return (
      <a
        href={content.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-start gap-3 rounded-xl border border-[color:var(--promo-accent)]/20 bg-sidebar p-3 transition-all duration-300 hover:border-[color:var(--promo-accent)]/45"
      >
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[color:var(--promo-accent)]/15 text-[color:var(--promo-accent)]">
          <Play size={14} fill="currentColor" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 pr-5">
          <span className="block text-[13px] font-semibold leading-snug text-text-primary">
            {content.headline}
          </span>
          <span className="mt-1 block text-[11px] font-semibold text-[color:var(--promo-accent)]">
            {content.sidebarSubtitle ?? "Claim Now"}
          </span>
        </div>
        <ExternalLink
          size={13}
          className="absolute right-2.5 top-2.5 text-[color:var(--promo-accent)]/70 group-hover:text-[color:var(--promo-accent)]"
          aria-hidden
        />
      </a>
    );
  }

  if (template === "modal") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.98, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="relative w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-white/10 bg-sidebar p-5 sm:p-8 shadow-2xl safe-bottom"
          onClick={(e) => e.stopPropagation()}
        >
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-text-muted hover:text-white"
              aria-label="Close"
            >
              ×
            </button>
          )}
          {content.badge && (
            <span className="text-xs font-black text-accent uppercase tracking-widest">
              {content.badge}
            </span>
          )}
          <h2 className="text-2xl font-bold text-white mt-2">{content.headline}</h2>
          {bodies[0] && <p className="text-text-secondary mt-2">{bodies[0]}</p>}
          {content.bullets && (
            <ul className="mt-4 space-y-2">
              {content.bullets.map((b, i) => (
                <li key={i} className="text-sm text-text-secondary flex gap-2">
                  <span className="text-accent">✓</span> {b}
                </li>
              ))}
            </ul>
          )}
          {content.scarcity && (
            <div className="mt-4 text-xs text-text-muted">
              {content.scarcity.current}/{content.scarcity.total} {content.scarcity.label}
            </div>
          )}
          {content.ctaLabel && content.ctaUrl && (
            <button
              type="button"
              onClick={() => {
                window.open(content.ctaUrl, "_blank");
                onClose?.();
              }}
              className="btn-primary w-full mt-6"
            >
              {content.ctaLabel}
            </button>
          )}
        </motion.div>
      </motion.div>
    );
  }

  if (template === "toast") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:left-6 sm:bottom-6 z-50 sm:max-w-sm rounded-xl border border-white/10 bg-sidebar p-4 shadow-xl safe-bottom"
      >
        <p className="text-sm font-bold text-white">{content.headline}</p>
        <p className="text-xs text-text-muted mt-1">
          {content.toastMessage}{" "}
          {content.toastAmount && (
            <span className="text-green-400 font-bold">{content.toastAmount}</span>
          )}
        </p>
        {content.ctaLabel && content.ctaUrl && (
          <button
            type="button"
            onClick={() => window.open(content.ctaUrl, "_blank")}
            className="text-xs text-accent font-bold mt-2 hover:underline"
          >
            {content.ctaLabel}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-2 right-2 text-text-muted text-xs"
          >
            ×
          </button>
        )}
      </motion.div>
    );
  }

  return null;
}
