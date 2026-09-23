import { FeatureGuard } from "@/components/layout/FeatureGuard";
import TrafficPinsLibrary from "@/features/traffic-pins/pages/TrafficPinsLibrary";

export default function TrafficPinsRoute() {
  return <FeatureGuard feature="traffic-pins"><TrafficPinsLibrary /></FeatureGuard>;
}
