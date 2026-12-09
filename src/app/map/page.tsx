import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "World Atlas | Vreyan & Lausier",
};

export default function WorldMapPage() {
  return (
    <ComingSoonPortal
      title="World Atlas"
      titleTh="แผนที่ทวีปโลซีเอร์"
      vreyanTitle="Law Serr"
      subtitle="Cartographic Survey of the Continent of Lausier"
      subtitleTh="แผนที่ภูมิศาสตร์แห่งทวีปโลซีเอร์ตอนใต้"
      description="Survey the southern continent of Lausier with interactive region pins, trade corridors, and linguistic dialect overlays."
      descriptionTh="สำรวจทวีปโลซีเอร์พร้อมหมุดพิกัดดินแดน เส้นทางการค้า และแผนที่การกระจายตัวของภาษาถิ่น"
      plannedHighlights={[
        "Zoomable cartographic viewport spanning Vofraynia, Afrana, and Chestien",
        "Clickable location beacons backed by locationsRepo",
        "Historical border overlays from before and after the Great Partition",
      ]}
      plannedHighlightsTh={[
        "แผนที่ซูมได้ครอบคลุมโวเฟรย์เนีย อาฟรานา และเชสเทียน",
        "หมุดสถานที่เชื่อมข้อมูล locationsRepo",
        "ชั้นข้อมูลเขตแดนประวัติศาสตร์ก่อนและหลังยุคมหาการแบ่งแยก",
      ]}
    />
  );
}
