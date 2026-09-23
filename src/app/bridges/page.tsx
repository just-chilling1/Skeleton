import { FeatureGuard } from "@/components/layout/FeatureGuard";
import { BridgeLibrary } from "@/features/wealth-sync/components/BridgeLibrary";

export default function BridgesPage() {
  return (
    <FeatureGuard feature="wealth-sync">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bridge library</p>
          <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Your published pages</h1>
          <p className="mt-3 subtitle">Open, share, pause, or remove your hosted review pages.</p>
        </header>
        <BridgeLibrary />
      </div>
    </FeatureGuard>
  );
}
