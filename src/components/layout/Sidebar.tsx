"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  ChevronRight,
  Gift,
  Lock,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { brand } from "@/config/brand.config";
import { homeNav, premiumSectionLabel, supportNav, trainingNav } from "@/config/navigation.config";
import {
  getVisibleWorkflowSteps,
  getVisibleB2bNav,
  getVisibleArticleToolsNav,
  getVisibleImageToolsNav,
  getVisibleGrowthToolsNav,
  getVisibleCommentPackNav,
  getVisibleResourceNav,
  getVisiblePremiumNav,
  isNavItemLocked,
} from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";
import { SidebarPromos } from "./PromoOrchestrator";
import { useWorkflowNav } from "@/context/WorkflowNavContext";
import { BrandLogo } from "./BrandLogo";
import { applySidebarLayout, persistSidebarCollapsed, readSidebarCollapsed } from "@/lib/sidebar-layout";
import { getPromosByPlacement } from "@/config/promos.config";
import { isFeatureEnabled } from "@/config/features.config";

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

function SectionLabel({
  children,
  compact,
  className,
}: {
  children: React.ReactNode;
  compact: boolean;
  className?: string;
}) {
  if (compact) return null;
  return (
    <div className={clsx("mb-2 flex items-center gap-2 px-1", className)}>
      <span className="shrink-0 text-[10px] font-black uppercase tracking-[0.25em] text-text-muted">
        {children}
      </span>
      <span className="h-px flex-1 bg-border-dim" aria-hidden />
    </div>
  );
}

function initialsFrom(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) return "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const workflowSteps = getVisibleWorkflowSteps();
  const b2bNav = getVisibleB2bNav();
  const articleToolsNav = getVisibleArticleToolsNav();
  const imageToolsNav = getVisibleImageToolsNav();
  const growthToolsNav = getVisibleGrowthToolsNav();
  const commentPackNav = getVisibleCommentPackNav();
  const resourceNav = getVisibleResourceNav();
  const premiumItems = getVisiblePremiumNav();
  const workflow = useWorkflowNav();
  const sidebarOffers = getPromosByPlacement("sidebar");
  const trainingItems = isFeatureEnabled("training") ? [trainingNav] : [];

  const compactNav = collapsed && !mobileOpen;

  useEffect(() => {
    const stored = readSidebarCollapsed();
    setCollapsed(stored);
    applySidebarLayout(stored);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (cancelled || !data.user) return;
        const metaName = data.user.user_metadata?.full_name as string | undefined;
        const name = metaName?.trim() || data.user.email?.split("@")[0] || "";
        setDisplayName(name);
        setUserEmail(data.user.email ?? "");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      persistSidebarCollapsed(next);
      return next;
    });
  };

  const workflowProgress = workflow?.progress ?? 0;
  const currentWorkflowIndex = workflowSteps.findIndex((s) => s.path === pathname);
  const progress =
    currentWorkflowIndex >= 0
      ? ((currentWorkflowIndex + 1) / Math.max(workflowSteps.length, 1)) * 100
      : pathname === homeNav.path
        ? 0
        : 100;

  const handleLogout = async () => {
    onMobileClose?.();
    if (workflow?.resetSession) {
      await workflow.resetSession();
      return;
    }
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const handleNavClick = () => {
    onMobileClose?.();
  };

  const renderNavLink = (item: typeof homeNav) => {
    const isActive = pathname === item.path;
    const Icon = getNavIcon(item.icon);
    const locked = isNavItemLocked(item, workflowProgress);

    if (locked) {
      return (
        <div
          key={item.path}
          className={clsx(
            "command-nav-link group py-3 sm:py-4 opacity-40 cursor-not-allowed",
            compactNav && "justify-center px-2"
          )}
          title="Complete the previous step first"
        >
          <div className={clsx("flex items-center gap-3 sm:gap-4 min-w-0", compactNav && "justify-center")}>
            <Lock size={18} className="text-text-muted shrink-0" />
            {!compactNav && (
              <span className="brand-font tracking-wide text-sm font-medium text-text-muted leading-snug">
                {item.label}
              </span>
            )}
          </div>
        </div>
      );
    }

    return (
      <Link
        key={item.path}
        href={item.path}
        onClick={handleNavClick}
        title={compactNav ? item.label : undefined}
        className={clsx("command-nav-link group py-3 sm:py-4", isActive && "active", compactNav && "justify-center px-2")}
      >
        <div className={clsx("flex items-center gap-3 sm:gap-4 min-w-0 flex-1", compactNav && "flex-none justify-center")}>
          <Icon
            size={18}
            className={clsx(
              "shrink-0",
              isActive ? "text-accent" : "text-text-muted group-hover:text-text-primary"
            )}
          />
          {!compactNav && (
            <span className="brand-font tracking-wide text-sm font-medium leading-snug">{item.label}</span>
          )}
        </div>
        {isActive && !compactNav && <ChevronRight size={14} className="text-accent ml-2 shrink-0" />}
      </Link>
    );
  };

  const renderSection = (label: string, items: typeof homeNav[]) => {
    if (items.length === 0) return null;
    return (
      <>
        <SectionLabel compact={compactNav} className="mt-4">
          {label}
        </SectionLabel>
        {items.map((item) => renderNavLink(item))}
      </>
    );
  };

  const supportItem = supportNav[0]!;
  const SupportIcon = getNavIcon(supportItem.icon);
  const firstName = displayName.split(" ")[0] || userEmail.split("@")[0] || "Member";
  const initials = initialsFrom(displayName, userEmail);

  return (
    <aside
      className={clsx(
        "fixed inset-y-0 left-0 z-50 flex flex-col h-[100dvh] overflow-hidden border-r border-border-dim shrink-0",
        "w-[min(18rem,88vw)] lg:w-[var(--sidebar-w)]",
        "transition-[transform,width] duration-300 ease-out",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
      style={{ backgroundColor: brand.colors.sidebar }}
    >
      {workflowSteps.length > 0 && (
        <div className="absolute left-0 top-0 w-0.5 h-full bg-border-dim z-0">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${progress}%` }}
            className="w-full shadow-brand"
            style={{ backgroundColor: brand.colors.primary }}
            transition={{ duration: 1, ease: "circOut" }}
          />
        </div>
      )}

      <div className="flex flex-col relative z-10 h-full min-h-0">
        <div
          className={clsx(
            "shrink-0 border-b border-border-dim",
            compactNav ? "p-3" : "p-4 sm:p-6 pb-4 sm:pb-5"
          )}
        >
          <div className={clsx("flex w-full items-center", compactNav ? "flex-col gap-3" : "gap-2")}>
            <Link
              href="/dashboard"
              onClick={handleNavClick}
              className={clsx(
                "transition-opacity hover:opacity-90 min-w-0",
                compactNav ? "flex w-full justify-center" : "flex-1"
              )}
              title={brand.productName}
            >
              <BrandLogo size="sm" showTagline={false} compact={compactNav} iconOnly={compactNav} />
            </Link>
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={clsx(
                "hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-dim text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary",
                !compactNav && "ml-auto"
              )}
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <button
              type="button"
              aria-label="Close menu"
              onClick={onMobileClose}
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-dim text-text-muted hover:text-text-primary"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto no-scrollbar px-3 py-4 sm:px-4 sm:py-5">
          <div className="mb-3 flex flex-col gap-1">
            <SectionLabel compact={compactNav}>Navigation</SectionLabel>
            {renderNavLink(homeNav)}
            {workflowSteps.length > 0 && (
              <>
                <SectionLabel compact={compactNav} className="mt-4">
                  Workflow
                </SectionLabel>
                {workflowSteps.map((step) => renderNavLink(step))}
              </>
            )}
            {renderSection("Image Tools", imageToolsNav)}
            {renderSection("Growth Tools", growthToolsNav)}
            {renderSection("Comment Tools", commentPackNav)}
            {renderSection("Outreach", b2bNav)}
            {renderSection("Article Tools", articleToolsNav)}
            {renderSection("Training", trainingItems)}
            {renderSection("More Training", resourceNav)}
          </div>

          {!compactNav && (premiumItems.length > 0 || sidebarOffers.length > 0) ? (
            <div className="mt-2 flex flex-col gap-3">
              {premiumItems.length > 0 ? (
                <section
                  aria-labelledby="premium-features-heading"
                  className="rounded-[14px] border border-accent/30 bg-page/60 p-3 shadow-[0_0_24px_rgba(234,179,8,0.08)]"
                >
                  <div className="flex items-center gap-2 px-1">
                    <Sparkles className="shrink-0 text-accent" size={15} aria-hidden />
                    <span
                      id="premium-features-heading"
                      className="flex-1 text-[11px] font-bold uppercase tracking-[0.14em] text-text-primary"
                    >
                      {premiumSectionLabel}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-col">
                    {premiumItems.map((item) => renderNavLink(item))}
                  </div>
                </section>
              ) : null}

              {sidebarOffers.length > 0 ? (
                <section
                  aria-labelledby="exclusive-offers-heading"
                  className="rounded-[14px] border border-[color:var(--promo-accent)]/35 bg-page/60 p-3 shadow-[0_0_24px_rgba(12,189,160,0.12)]"
                >
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <Gift className="shrink-0 text-[color:var(--promo-accent)]" size={15} aria-hidden />
                    <span
                      id="exclusive-offers-heading"
                      className="flex-1 text-[11px] font-bold uppercase tracking-[0.14em] text-text-primary"
                    >
                      Exclusive Offers
                    </span>
                    <span className="rounded-full bg-[color:var(--promo-accent)]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[color:var(--promo-accent)]">
                      Partner
                    </span>
                  </div>
                  <SidebarPromos />
                </section>
              ) : null}
            </div>
          ) : null}
        </nav>

        <div className="shrink-0 border-t border-border-dim px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex flex-col gap-3">
            <Link
              href={supportItem.path}
              onClick={handleNavClick}
              title={compactNav ? supportItem.label : undefined}
              className={clsx(
                "command-nav-link group py-3",
                pathname === supportItem.path && "active",
                compactNav && "justify-center px-2"
              )}
            >
              <div className={clsx("flex items-center gap-3", compactNav && "justify-center")}>
                <SupportIcon
                  size={18}
                  className={clsx(
                    "shrink-0",
                    pathname === supportItem.path ? "text-accent" : "text-text-muted group-hover:text-text-primary"
                  )}
                />
                {!compactNav && (
                  <span className="brand-font text-sm font-medium tracking-wide">{supportItem.label}</span>
                )}
              </div>
            </Link>

            {compactNav ? (
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="flex h-10 w-10 items-center justify-center self-center rounded-lg border border-border-dim text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary"
              >
                <LogOut size={16} />
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-border-dim bg-page/70 p-2.5">
                <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-text-on-accent">
                  {initials}
                  <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-page bg-green-400" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-text-primary">{firstName}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">Active Member</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-dim text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary"
                >
                  <LogOut size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
