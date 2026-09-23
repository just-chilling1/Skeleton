import { FeatureGuard } from "@/components/layout/FeatureGuard";
import SendInstructionsPage from "@/features/b2b-outreach/pages/SendInstructionsPage";

export default function Page() {
  return <FeatureGuard feature="b2b-outreach"><SendInstructionsPage /></FeatureGuard>;
}
