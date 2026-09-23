import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ProtectorPage from "@/features/protector/pages/ProtectorPage";

export default function Page() {
  return (
    <FeatureGuard feature="protector">
      <ProtectorPage />
    </FeatureGuard>
  );
}
