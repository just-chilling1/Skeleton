import { FeatureGuard } from "@/components/layout/FeatureGuard";
import TrafficPinsPage from "@/features/traffic-pins/pages/TrafficPinsPage";

export default async function TrafficPinsWorkspaceRoute({ params }: { params: Promise<{ assetId: string }> }) {
  const { assetId } = await params;
  return <FeatureGuard feature="traffic-pins"><TrafficPinsPage assetId={assetId} /></FeatureGuard>;
}
