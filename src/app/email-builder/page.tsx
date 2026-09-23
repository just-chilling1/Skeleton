import { FeatureGuard } from "@/components/layout/FeatureGuard";
import EmailBuilderPage from "@/features/b2b-outreach/pages/EmailBuilderPage";

export default function Page() {
  return <FeatureGuard feature="b2b-outreach"><EmailBuilderPage /></FeatureGuard>;
}
