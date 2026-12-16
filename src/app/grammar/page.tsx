import grammarEnData from "@/data/grammar.json";
import grammarThData from "@/data/grammar-th.json";
import { GrammarManualClient } from "@/components/grammar/GrammarManualClient";
import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import type { GrammarReferenceData } from "@/types/grammar";

export const metadata = {
  title: "Grammar & Study Desk | The Lausier Compendium",
  description:
    "Interactive descriptive grammar of Modern Vreyan, Mekhia abugida reference, flashcards, script drills, and sentence practice.",
};

export const revalidate = 60;

export default async function GrammarPage() {
  const entries = await getAllLexiconEntries();

  return (
    <GrammarManualClient
      dataEn={grammarEnData as GrammarReferenceData}
      dataTh={grammarThData as GrammarReferenceData}
      entries={entries}
    />
  );
}
