"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Sparkles } from "lucide-react";
import { getVisibleUpgradeNav } from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";
import { premiumSectionLabel } from "@/config/navigation.config";

interface ExclusiveOffersNavSectionProps {
  onNavigate?: () => void;
  collapsed?: boolean;
}

function isActivePath(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * Shared premium navigation section. Product-specific premium items are
 * supplied by the feature-gated navigation config.
 */
export function ExclusiveOffersNavSection({
  onNavigate,
  collapsed = false,
}: ExclusiveOffersNavSectionProps) {
  const pathname = usePathname();
  const items = getVisibleUpgradeNav();

  if (items.length === 0 || collapsed) return null;

  return (
    <section
      aria-labelledby="exclusive-offers-heading"
      className="flex flex-col mx-1 sm:mx-2 mt-4"
    >
      <div className="bg-page border border-accent/20 rounded-[14px] p-3 sm:p-4 flex flex-col gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
        <div className="flex items-center gap-2 mb-1 px-1">
          <Sparkles className="text-accent shrink-0" size={16} strokeWidth={2} />
          <span
            id="exclusive-offers-heading"
            className="text-[11px] font-bold tracking-[0.12em] sm:tracking-[0.15em] text-accent uppercase"
          >
            {premiumSectionLabel}
          </span>
        </div>
        {items.map((item) => {
          const Icon = getNavIcon(item.icon);
          const active = isActivePath(pathname, item.path);

          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex items-center justify-center gap-2 sm:gap-3 py-3 sm:py-3.5 rounded-full transition-all duration-300 border text-center",
                active
                  ? "bg-accent/10 border-accent/40 text-accent"
                  : "bg-sidebar border-white/5 text-text-muted hover:border-white/10 hover:text-text-primary"
              )}
            >
              <Icon size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
              <span className="text-[13px] sm:text-[14px] font-medium tracking-wide leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
