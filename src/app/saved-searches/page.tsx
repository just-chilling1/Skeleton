import { FeatureGuard } from "@/components/layout/FeatureGuard";
import SavedSearchesPage from "@/features/b2b-outreach/pages/SavedSearchesPage";

export default function Page() {
  return <FeatureGuard feature="b2b-outreach"><SavedSearchesPage /></FeatureGuard>;
}
