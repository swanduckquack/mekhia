import React, { Suspense } from "react";
import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import { DictionaryClient } from "@/components/dictionary/DictionaryClient";

export const metadata = {
  title: "Vreyan Dictionary | Vreyan & Lausier",
  description:
    "Explore the Vreyan Wiki-Dictionary with Mekhia abugida script renderings, IPA transcriptions, etymology, and interlinear usage examples.",
};

export default async function DictionaryPage() {
  const entries = await getAllLexiconEntries();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-xs uppercase tracking-[0.2em] text-parchment-muted">
          Loading Vreyan Lexicon...
        </div>
      }
    >
      <DictionaryClient entries={entries} />
    </Suspense>
  );
}
