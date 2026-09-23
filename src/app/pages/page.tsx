import { FeatureGuard } from "@/components/layout/FeatureGuard";
import CommentPackVaultPage from "@/features/comment-pack/pages/CommentPackVaultPage";

export default function CommentPacksRoute() {
  return <FeatureGuard feature="comment-pack"><CommentPackVaultPage /></FeatureGuard>;
}
