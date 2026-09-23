"use client";

import { isFeatureEnabled } from "@/config/features.config";
import { CoreWorkflowProvider } from "@/features/core-workflow/CoreWorkflowProvider";
import { BlogBuilderProvider } from "@/features/blog-builder/context/BlogBuilderContext";
import { ExtractionWorkflowProvider } from "@/features/extraction-workflow/ExtractionWorkflowProvider";
import { BrandStyleProvider } from "./BrandStyleProvider";
import { Shell } from "./Shell";

export function AppProviders({ children }: { children: React.ReactNode }) {
  // Shell owns the responsive Sidebar, BottomNav, and public-page bypass.
  const appChrome = (
    <BrandStyleProvider>
      <Shell>{children}</Shell>
    </BrandStyleProvider>
  );

  let providers = appChrome;
  if (isFeatureEnabled("core-workflow")) providers = <CoreWorkflowProvider>{providers}</CoreWorkflowProvider>;
  // Providers remain mounted so direct route requests fail gracefully when a
  // feature is disabled; navigation and APIs still enforce feature flags.
  providers = <BlogBuilderProvider>{providers}</BlogBuilderProvider>;
  providers = <ExtractionWorkflowProvider>{providers}</ExtractionWorkflowProvider>;
  return providers;
}
