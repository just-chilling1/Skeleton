import { FeatureGuard } from "@/components/layout/FeatureGuard";
import PortfolioPage from "@/features/portfolio/pages/PortfolioPage";

export default function PortfolioRoute() {
  return <FeatureGuard feature="portfolio"><PortfolioPage /></FeatureGuard>;
}
