import { FeatureGuard } from "@/components/layout/FeatureGuard";
import ArticleImagesPage from "@/features/article-images/pages/ArticleImagesPage";

export default function ImagesRoute() {
  return <FeatureGuard feature="article-images"><ArticleImagesPage /></FeatureGuard>;
}
