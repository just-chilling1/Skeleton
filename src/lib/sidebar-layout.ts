import { storageKeys } from "@/lib/storage-keys";

const SIDEBAR_WIDTH_EXPANDED = "18rem";
const SIDEBAR_WIDTH_COLLAPSED = "76px";

export function readSidebarCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(storageKeys.sidebarCollapsed) === "1";
}

export function applySidebarLayout(collapsed: boolean) {
  document.documentElement.dataset.sidebar = collapsed ? "collapsed" : "expanded";
  document.documentElement.style.setProperty(
    "--sidebar-w",
    collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED
  );
}

export function persistSidebarCollapsed(collapsed: boolean) {
  localStorage.setItem(storageKeys.sidebarCollapsed, collapsed ? "1" : "0");
  applySidebarLayout(collapsed);
}
