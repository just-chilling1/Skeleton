import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ResultsPage from "@/features/results/pages/ResultsPage";

export default function ResultsRoute() {
  return <FeatureGuard feature="results"><ResultsPage /></FeatureGuard>;
}
