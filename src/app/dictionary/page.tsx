import React, { Suspense } from "react";
import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import { DictionaryClient } from "@/components/dictionary/DictionaryClient";

// Revalidate live Google Sheet lexicon data every 60 seconds in production
export const revalidate = 60;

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
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
          Loading Vreyan Lexicon...
        </div>
      }
    >
      <DictionaryClient entries={entries} />
    </Suspense>
  );
}
