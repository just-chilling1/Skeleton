import { FeatureGuard } from "@/components/layout/FeatureGuard";
import MoneyPageLibrary from "@/features/money-page/pages/MoneyPageLibrary";

export default function MoneyPageRoute() {
  return <FeatureGuard feature="money-page"><MoneyPageLibrary /></FeatureGuard>;
}
