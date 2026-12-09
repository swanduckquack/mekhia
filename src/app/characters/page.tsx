import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "Characters | Vreyan & Lausier",
};

export default function CharactersPage() {
  return (
    <ComingSoonPortal
      title="Characters"
      titleTh="ทำเนียบตัวละคร"
      vreyanTitle="Zan Zen"
      subtitle="Sovereigns, Scholars & Envoys of Lausier"
      subtitleTh="กษัตริย์ นักปราชญ์ และราชทูตแห่งโลซีเอร์"
      description="An editorial character archive pairing full-bleed portraits with Vreyan honorifics, noble allegiances, and recorded dialogue."
      descriptionTh="แฟ้มประวัติตัวละครที่ผสานภาพประกอบเต็มกรอบเข้ากับคำยกย่องภาษาเวยัน ราชตระกูล และบทสนทนาประจำตัว"
      plannedHighlights={[
        "Interactive character dossiers backed by Supabase charactersRepo",
        "Faction filters across Vofraynia, Afrana, Chestien, and the Kingdom of Meres",
        "Dual-script nameplates rendered in the Mekhia abugida",
      ]}
      plannedHighlightsTh={[
        "แฟ้มประวัติตัวละครเชื่อมฐานข้อมูล Supabase charactersRepo",
        "ตัวกรองฝ่ายและดินแดนทั่วโวเฟรย์เนีย อาฟรานา เชสเทียน และราชอาณาจักรเมเรส",
        "ป้ายนามสองอักษรที่แสดงผลด้วยอักษรอาบูกีดาเมเคีย",
      ]}
    />
  );
}
