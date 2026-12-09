import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "Characters | Vreyan & Lausier",
};

export default function CharactersPage() {
  return (
    <ComingSoonPortal
      title="CHARACTERS"
      vreyanTitle="Zan Zen"
      subtitle="Sovereigns, Scholars & Envoys of Lausier"
      description="An interactive character gallery inspired by modern game portals, pairing full-bleed portraits with Vreyan honorifics, noble allegiances, and voice lines."
      plannedHighlights={[
        "Interactive character dossier cards backed by Supabase charactersRepo",
        "Faction filters across Vofraynia, Afrana, Chestien, and the Kingdom of Meres",
        "Dual-script nameplates rendered in the Mekhia abugida",
      ]}
    />
  );
}
