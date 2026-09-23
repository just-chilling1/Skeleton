import { FeatureGuard } from "@/components/layout/FeatureGuard";
import TenXPage from "@/features/premium-10x/pages/TenXPage";

export default function TenXRoute() {
  return <FeatureGuard feature="premium-10x"><TenXPage /></FeatureGuard>;
}
