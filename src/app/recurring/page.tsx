import { FeatureGuard } from "@/components/layout/FeatureGuard";
import RecurringPage from "@/features/premium-recurring/pages/RecurringPage";

export default function Page() {
  return (
    <FeatureGuard feature="premium-recurring">
      <RecurringPage />
    </FeatureGuard>
  );
}
