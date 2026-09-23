import { FeatureGuard } from "@/components/layout/FeatureGuard";
import { SyncWizard } from "@/features/wealth-sync/components/SyncWizard";

export default function SyncPage() {
  return (
    <FeatureGuard feature="wealth-sync">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bridge builder</p>
          <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Create a shareable review page</h1>
          <p className="mt-3 subtitle">Turn an affiliate offer into a clear, hosted page your audience can review.</p>
        </header>
        <SyncWizard />
      </div>
    </FeatureGuard>
  );
}
