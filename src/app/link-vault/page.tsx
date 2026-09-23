import { FeatureGuard } from "@/components/layout/FeatureGuard";
import { isFeatureEnabled } from "@/config/features.config";
import MoneyLinksVaultPage from "@/features/money-links-vault/pages/MoneyLinksVaultPage";
import { ArmLinksPage } from "@/features/blog-builder/pages/WorkflowPages";

export default function Page() {
  if (isFeatureEnabled("money-links-vault")) {
    return <FeatureGuard feature="money-links-vault"><MoneyLinksVaultPage /></FeatureGuard>;
  }
  return <FeatureGuard feature="blog-builder"><ArmLinksPage /></FeatureGuard>;
}

