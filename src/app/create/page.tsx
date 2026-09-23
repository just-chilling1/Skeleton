import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ArticleWizardPage from "@/features/article-wizard/pages/ArticleWizardPage";
import CommentPackPage from "@/features/comment-pack/pages/CommentPackPage";
import { isFeatureEnabled } from "@/config/features.config";

export default function CreateArticleRoute() {
  if (isFeatureEnabled("comment-pack")) {
    return <FeatureGuard feature="comment-pack"><CommentPackPage /></FeatureGuard>;
  }
  return <FeatureGuard feature="article-wizard"><ArticleWizardPage /></FeatureGuard>;
}
