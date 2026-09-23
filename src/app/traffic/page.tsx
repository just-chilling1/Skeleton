import { FeatureGuard } from "@/components/layout/FeatureGuard";
import TrafficHubPage from "@/features/traffic-hub/pages/TrafficHubPage";

export default function TrafficPage() {
  return (
    <FeatureGuard feature="traffic-hub">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Traffic hub</p>
          <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Find relevant places to share</h1>
          <p className="mt-3 subtitle">Discover discussion targets, write a useful response, and choose where to post it.</p>
        </header>
        <TrafficHubPage />
      </div>
    </FeatureGuard>
  );
}
