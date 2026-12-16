import grammarEnData from "@/data/grammar.json";
import grammarThData from "@/data/grammar-th.json";
import { GrammarManualClient } from "@/components/grammar/GrammarManualClient";
// import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import type { GrammarReferenceData } from "@/types/grammar";

export const metadata = {
  title: "Grammar & Mekhia Reference | The Lausier Compendium",
  description:
    "Interactive descriptive grammar of Modern Vreyan: Kudul genealogy, IPA phonology, Mekhia abugida rules, sociolinguistic pronouns, noun phrases, and verbal morphology.",
};

export default function GrammarPage() {
  // const entries = await getAllLexiconEntries();

  return (
    <GrammarManualClient
      dataEn={grammarEnData as GrammarReferenceData}
      dataTh={grammarThData as GrammarReferenceData}
    />
  );
}
