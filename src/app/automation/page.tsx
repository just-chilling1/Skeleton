import { FeatureGuard } from "@/components/layout/FeatureGuard";
import AutomationPage from "@/features/premium-automation/pages/AutomationPage";

export default function AutomationRoute() {
  return <FeatureGuard feature="premium-automation"><AutomationPage /></FeatureGuard>;
}
