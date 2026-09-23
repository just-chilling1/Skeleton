import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ActivatePage from "@/features/asset-activator/pages/ActivatePage";

export default function ActivateRoute() {
  return <FeatureGuard feature="asset-activator"><ActivatePage /></FeatureGuard>;
}
