import { brand } from "@/config/brand.config";

export function PremiumFooter({ children }: { children?: React.ReactNode }) {
  return (
    <p className="mt-1 text-xs text-text-muted">
      {children ?? `Powered by ${brand.productName}.`}
    </p>
  );
}
