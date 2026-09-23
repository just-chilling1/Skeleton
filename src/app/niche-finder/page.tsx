import { FeatureGuard } from "@/components/layout/FeatureGuard";
import NicheFinderPage from "@/features/niche-finder/pages/NicheFinderPage";

export default function Page() {
  return (
    <FeatureGuard feature="niche-finder">
      <NicheFinderPage />
    </FeatureGuard>
  );
}
