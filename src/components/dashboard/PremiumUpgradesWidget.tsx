"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { clsx } from "clsx";
import { Card } from "@/components/ui/card";
import { premiumSectionLabel } from "@/config/navigation.config";
import { getVisiblePremiumNav } from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";

export function PremiumUpgradesWidget() {
  const pathname = usePathname();
  const items = getVisiblePremiumNav();

  if (items.length === 0) return null;

  return (
    <Card className="flex flex-col gap-4 border-accent/25" aria-label={premiumSectionLabel}>
      <div className="flex items-start gap-3 border-b border-border-dim pb-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-accent">
          <Sparkles size={18} fill="currentColor" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            {premiumSectionLabel}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            Unlock the tools that drive the biggest results.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => {
          const Icon = getNavIcon(item.icon);
          const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);

          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={isActive ? "page" : undefined}
              className={clsx(
                "group flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors",
                isActive
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-border-dim bg-page/40 text-text-primary hover:border-accent/30 hover:bg-accent/5"
              )}
            >
              <span
                className={clsx(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                  isActive
                    ? "border-accent/40 bg-accent/15 text-accent"
                    : "border-border-dim bg-surface text-text-muted group-hover:border-accent/30 group-hover:text-accent"
                )}
              >
                <Icon size={15} aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium leading-snug">{item.label}</span>
              <ArrowRight
                size={14}
                className={clsx(
                  "shrink-0 transition-transform group-hover:translate-x-0.5",
                  isActive ? "text-accent" : "text-text-muted group-hover:text-accent"
                )}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
