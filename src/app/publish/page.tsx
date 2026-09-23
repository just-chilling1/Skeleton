import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ArticlePublishPage from "@/features/article-publish/pages/ArticlePublishPage";

export default function PublishRoute() {
  return <FeatureGuard feature="article-publish"><ArticlePublishPage /></FeatureGuard>;
}
