"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LogOut, ChevronRight, Lock, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { brand } from "@/config/brand.config";
import { homeNav } from "@/config/navigation.config";
import {
  getVisibleWorkflowSteps,
  getVisibleB2bNav,
  getVisibleArticleToolsNav,
  getVisibleImageToolsNav,
  getVisibleGrowthToolsNav,
  getVisibleCommentPackNav,
  getVisiblePremiumNav,
  getCoreResourceNav,
  getVisibleResourceNav,
  isNavItemLocked,
} from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";
import { SidebarPromos } from "./PromoOrchestrator";
import { isFeatureEnabled } from "@/config/features.config";
import { LiveActivityTicker } from "@/features/dopamine/components/LiveActivityTicker";
import { useWorkflowNav } from "@/context/WorkflowNavContext";
import { BrandLogo } from "./BrandLogo";
import { ExclusiveOffersNavSection } from "./ExclusiveOffersNavSection";
import { applySidebarLayout, persistSidebarCollapsed, readSidebarCollapsed } from "@/lib/sidebar-layout";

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
    <span
      className={clsx(
        "block text-[10px] font-black tracking-[0.25em] sm:tracking-[0.3em] text-text-muted uppercase px-3 sm:px-5 mb-2",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const workflowSteps = getVisibleWorkflowSteps();
  const b2bNav = getVisibleB2bNav();
  const articleToolsNav = getVisibleArticleToolsNav();
  const imageToolsNav = getVisibleImageToolsNav();
  const growthToolsNav = getVisibleGrowthToolsNav();
  const commentPackNav = getVisibleCommentPackNav();
  const premiumNav = getVisiblePremiumNav();
  const coreResourceNav = getCoreResourceNav();
  const resourceNav = getVisibleResourceNav();
  const workflow = useWorkflowNav();

  const compactNav = collapsed && !mobileOpen;

  useEffect(() => {
    const stored = readSidebarCollapsed();
    setCollapsed(stored);
    applySidebarLayout(stored);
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

        <nav className="flex flex-col gap-2 w-full flex-1 overflow-y-auto no-scrollbar px-4 sm:px-6 py-4 sm:py-6 pb-6">
          <div className="flex flex-col gap-2 mb-4 sm:mb-6">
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
            {renderSection("Resources", coreResourceNav)}
            {renderSection("More Training", resourceNav)}
            {renderSection("Premium Features", premiumNav)}
          </div>

          {!compactNav ? <SidebarPromos /> : null}

          <ExclusiveOffersNavSection onNavigate={handleNavClick} collapsed={compactNav} />

          <div className="flex flex-col gap-3 mt-auto pt-4 sm:pt-6">
            {!compactNav && isFeatureEnabled("dopamine") ? <LiveActivityTicker /> : null}
            <button
              type="button"
              onClick={handleLogout}
              title={compactNav ? "Logout" : undefined}
              className={clsx(
                "command-nav-link group py-3 sm:py-4 text-red-500/60 hover:text-red-500 hover:bg-red-500/5 transition-all duration-300",
                compactNav && "justify-center px-2"
              )}
            >
              <div className={clsx("flex items-center gap-3 sm:gap-4", compactNav && "justify-center")}>
                <LogOut size={18} className="shrink-0" />
                {!compactNav && <span className="brand-font tracking-wide text-sm font-medium">Logout</span>}
              </div>
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
}
