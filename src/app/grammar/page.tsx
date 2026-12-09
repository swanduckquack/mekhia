import grammarData from "@/data/grammar.json";
import { GrammarManualClient } from "@/components/grammar/GrammarManualClient";
import type { GrammarReferenceData } from "@/types/grammar";

export const metadata = {
  title: "Grammar & Mekhia Script Reference | Vreyan & Lausier",
  description:
    "Interactive descriptive grammar of Modern Vreyan: Kudul genealogy, IPA phonology, Mekhia abugida rules, sociolinguistic pronouns, noun phrases, and verbal morphology.",
};

export default function GrammarPage() {
  const data = grammarData as GrammarReferenceData;
  return <GrammarManualClient data={data} />;
}
