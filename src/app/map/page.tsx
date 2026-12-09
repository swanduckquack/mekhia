import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "World Map | Vreyan & Lausier",
};

export default function WorldMapPage() {
  return (
    <ComingSoonPortal
      title="WORLD MAP"
      vreyanTitle="Law Serr"
      subtitle="Cartographic Atlas of the Continent of Lausier"
      description="Explore the southern continent of Lausier with interactive region pins, trade corridors, and linguistic dialect overlays."
      plannedHighlights={[
        "Zoomable cartographic viewport spanning Vofraynia, Afrana, and Chestien",
        "Clickable location beacons backed by locationsRepo",
        "Historical border overlays from before and after the Great Partition",
      ]}
    />
  );
}
