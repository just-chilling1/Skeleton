import { FeatureGuard } from "@/components/layout/FeatureGuard";
import DfyProfitPage from "@/features/premium-dfy-profit/pages/DfyProfitPage";

export default function Page() {
  return (
    <FeatureGuard feature="premium-dfy-profit">
      <DfyProfitPage />
    </FeatureGuard>
  );
}
