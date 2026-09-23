import { Suspense } from "react";
import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ProjectsPage from "@/features/product-wizard/pages/ProjectsPage";

export default function Page() {
  return (
    <FeatureGuard feature="product-wizard">
      <Suspense fallback={<div className="text-text-secondary">Loading...</div>}>
        <ProjectsPage />
      </Suspense>
    </FeatureGuard>
  );
}
