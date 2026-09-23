import { FeatureGuard } from "@/components/layout/FeatureGuard";
import CopyPastePage from "@/features/b2b-outreach/pages/CopyPastePage";

export default function Page() {
  return <FeatureGuard feature="b2b-outreach"><CopyPastePage /></FeatureGuard>;
}
