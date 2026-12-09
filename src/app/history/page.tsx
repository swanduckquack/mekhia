import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "History & Lore | Vreyan & Lausier",
};

export default function HistoryPage() {
  return (
    <ComingSoonPortal
      title="HISTORY & LORE"
      vreyanTitle="I Rra Fu"
      subtitle="Chronicles of Five Millennia"
      description="An interactive timeline chronicling the Kudul antiquity, the eight sovereign gods of the Order of Veritea, and the Great Partition."
      plannedHighlights={[
        "Scrollable era chronicle powered by timelineRepo",
        "Primary source excerpts with interlinear Vreyan-to-English glosses",
        "Cross-links directly into the Vreyan Wiki-Dictionary",
      ]}
    />
  );
}
