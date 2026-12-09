import grammarEnData from "@/data/grammar.json";
import grammarThData from "@/data/grammar-th.json";
import { GrammarManualClient } from "@/components/grammar/GrammarManualClient";
import type { GrammarReferenceData } from "@/types/grammar";

export const metadata = {
  title: "Grammar & Mekhia Reference | Vreyan & Lausier",
  description:
    "Interactive descriptive grammar of Modern Vreyan: Kudul genealogy, IPA phonology, Mekhia abugida rules, sociolinguistic pronouns, noun phrases, and verbal morphology.",
};

export default function GrammarPage() {
  return (
    <GrammarManualClient
      dataEn={grammarEnData as GrammarReferenceData}
      dataTh={grammarThData as GrammarReferenceData}
    />
  );
}
