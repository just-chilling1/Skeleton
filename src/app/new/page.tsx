import { Suspense } from "react";
import { FeatureGuard } from "@/components/layout/FeatureGuard";
import NewProductPage from "@/features/product-wizard/pages/NewProductPage";

export default function Page() {
  return (
    <FeatureGuard feature="product-wizard">
      <Suspense fallback={<div className="text-text-secondary">Loading...</div>}>
        <NewProductPage />
      </Suspense>
    </FeatureGuard>
  );
}
