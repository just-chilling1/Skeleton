"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { getVisibleBottomNav } from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";

function isActivePath(pathname: string, path: string): boolean {
  return pathname === path || (path !== "/dashboard" && pathname.startsWith(`${path}/`));
}

/**
 * Mobile-only quick navigation. The desktop sidebar remains the source of
 * truth for the full navigation tree.
 */
export function BottomNav() {
  const pathname = usePathname();
  const items = getVisibleBottomNav();

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Quick navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border-dim bg-page/95 px-2 pt-2 backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around gap-1">
        {items.map((item) => {
          const Icon = getNavIcon(item.icon);
          const active = isActivePath(pathname, item.path);

          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors",
                active
                  ? "bg-accent/10 text-accent"
                  : "text-text-muted hover:bg-brand-tint hover:text-text-primary"
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
