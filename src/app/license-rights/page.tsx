import { FeatureGuard } from "@/components/layout/FeatureGuard";
import LicenseRightsPage from "@/features/premium-license-rights/pages/LicenseRightsPage";

export default function Page() {
  return (
    <FeatureGuard feature="premium-license-rights">
      <LicenseRightsPage />
    </FeatureGuard>
  );
}
