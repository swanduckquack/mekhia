"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { formatPos } from "@/lib/i18n/ui";
import lexiconThData from "@/data/lexicon-th.json";
import type { LexiconDefinition, LexiconEntry } from "@/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
  etymology: string;
  exampleEn: string;
}

const lexiconTh = lexiconThData as Record<string, ThaiLexiconOverride>;

const FEATURED_SLUGS = [
  "i-rra",
  "law-serr",
  "a-zu",
  "tay-vas-trra",
  "a-zu-bikh",
  "i-di-lot",
  "ho-len-tay",
  "hay-kli",
  "khrra-mi",
  "rre",
];

interface LexiconSpecimenPlateProps {
  entries: LexiconEntry[];
}

/**
 * Reusable interactive Lexicon Specimen card (kept ready for future use).
 */
export function LexiconSpecimenPlate({ entries }: LexiconSpecimenPlateProps) {
  const { locale } = useLocale();

  const initialIndex = useMemo(() => {
    const idx = entries.findIndex((e) => e.slug === "i-rra");
    return idx >= 0 ? idx : 0;
  }, [entries]);

  const [specimenIdx, setSpecimenIdx] = useState<number>(initialIndex);
  const [featuredStep, setFeaturedStep] = useState<number>(0);

  const specimen = entries[specimenIdx] ?? entries[0];
  if (!specimen) return null;

  const handleNextSpecimen = () => {
    if (entries.length <= 1) return;
    const nextStep = featuredStep + 1;
    if (nextStep < FEATURED_SLUGS.length) {
      const targetIdx = entries.findIndex(
        (e) => e.slug === FEATURED_SLUGS[nextStep]
      );
      if (targetIdx >= 0) {
        setFeaturedStep(nextStep);
        setSpecimenIdx(targetIdx);
        return;
      }
    }
    setFeaturedStep(nextStep);
    let rand = Math.floor(Math.random() * entries.length);
    if (rand === specimenIdx) rand = (rand + 1) % entries.length;
    setSpecimenIdx(rand);
  };

  const specimenTh = lexiconTh[specimen.slug];
  const specimenDefs =
    locale === "th"
      ? specimen.definitions_th ?? specimenTh?.definitions ?? specimen.definitions
      : specimen.definitions;
  const specimenMeaning = specimenDefs.map((d) => d.text).join("; ");

  return (
    <div className="relative flex min-h-[380px] flex-1 flex-col justify-between overflow-hidden border border-ink/30 bg-forest-deep p-7 text-bone sm:min-h-[440px] sm:p-9">
      <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-bone/40" />
      <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-bone/40" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-bone/40" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-bone/40" />

      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="text-bone/60">
          NO. {String(specimenIdx + 1).padStart(3, "0")} / {entries.length}
        </span>
        <span className="bg-vermilion px-2 py-0.5 text-bone">
          {formatPos(specimen.pos, locale)}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={specimen.slug}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="my-8 flex flex-col items-center text-center"
        >
          <div className="text-bone">
            <MekhiaScript text={specimen.headword} ipa={specimen.ipa} size="lg" />
          </div>
          <h2 className="font-editorial mt-6 text-4xl font-bold tracking-tight text-bone sm:text-5xl">
            {specimen.headword}
          </h2>
          <p className="font-ipa mt-2 text-sm tracking-wide text-brass-soft">
            {specimen.ipa}
          </p>
          <div className="my-5 h-px w-16 bg-bone/20" />
          <p className="max-w-sm text-sm leading-relaxed text-bone/85 sm:text-base">
            {specimenMeaning}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-3 border-t border-bone/15 pt-4">
        <button
          type="button"
          onClick={handleNextSpecimen}
          className="inline-flex items-center gap-2 border border-bone/30 bg-bone/5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{locale === "th" ? "สุ่มคำถัดไป" : "Next Word"}</span>
        </button>

        <Link
          href={`/dictionary?word=${specimen.slug}`}
          className="inline-flex items-center gap-1.5 bg-vermilion px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-bone hover:text-ink"
        >
          <span>{locale === "th" ? "เปิดดูคำนี้" : "Inspect"}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
