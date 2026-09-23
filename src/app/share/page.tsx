import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ShareVaultPage from "@/features/comment-pack/pages/ShareVaultPage";

export default function ShareRoute() {
  return <FeatureGuard feature="comment-pack"><ShareVaultPage /></FeatureGuard>;
}
