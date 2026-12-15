import { ComingSoonPortal } from "@/components/common/ComingSoonPortal";

export const metadata = {
  title: "Chronicle & Lore | Vreyan & Lausier",
};

export default function HistoryPage() {
  return (
    <ComingSoonPortal
      title="Chronicle & Lore"
      titleTh="พงศาวดารและตำนาน"
      vreyanTitle="I Rra Fu"
      subtitle="Five Millennia of Kudul History"
      subtitleTh="ลำดับเหตุการณ์ห้าพันปีแห่งสายตระกูลคูดุล"
      description="An archival timeline chronicling the Kudul antiquity, the eight sovereign gods of the Order of Veritea, and the Great Partition."
      descriptionTh="เส้นเวลาจดหมายเหตุบันทึกยุคคูดุลโบราณ มหาเทพทั้งแปดแห่งภาคีเวริเทีย และเหตุการณ์มหาการแบ่งแยก"
      plannedHighlights={[
        "Scrollable era chronicle powered by timelineRepo",
        "Primary source excerpts with interlinear Vreyan-to-English/Thai glosses",
        "Cross-links directly into the Vreyan Lexicon",
      ]}
      plannedHighlightsTh={[
        "เส้นเวลาย้อนยุคเชื่อมฐานข้อมูล timelineRepo",
        "เอกสารปฐมภูมิพร้อมคำแปลบรรทัดต่อบรรทัดภาษาวิเรยา–ไทย/อังกฤษ",
        "ลิงก์เชื่อมโยงตรงเข้าสู่พจนานุกรมภาษาวิเรยา",
      ]}
    />
  );
}
