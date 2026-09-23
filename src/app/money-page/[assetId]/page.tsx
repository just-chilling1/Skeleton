import { FeatureGuard } from "@/components/layout/FeatureGuard";
import MoneyPageEditor from "@/features/money-page/pages/MoneyPageEditor";

export default function MoneyPageEditorRoute() {
  return <FeatureGuard feature="money-page"><MoneyPageEditor /></FeatureGuard>;
}
