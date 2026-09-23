import { FeatureGuard } from "@/components/layout/FeatureGuard";
import TenXPage from "@/features/premium-10x/pages/TenXPage";

export default function SocialPayoutsRoute() {
  return <FeatureGuard feature="premium-social"><TenXPage /></FeatureGuard>;
}
