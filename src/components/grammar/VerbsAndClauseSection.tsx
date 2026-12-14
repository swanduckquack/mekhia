"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { Locale } from "@/lib/i18n/LocaleContext";
import type { GrammarReferenceData } from "@/types/grammar";

interface VerbsAndClauseSectionProps {
  data: GrammarReferenceData["verbsAndClause"];
  locale: Locale;
}

type ClauseSubTab = "postpositions" | "interrogatives" | "numerals";

export function VerbsAndClauseSection({
  data,
  locale,
}: VerbsAndClauseSectionProps) {
  const isTh = locale === "th";
  const [activeTab, setActiveTab] = useState<ClauseSubTab>("postpositions");

  return (
    <section id="verbs-clause" className="scroll-mt-20 space-y-6">
      <div className="border-b border-ink/25 pb-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
          {isTh ? "บทที่ 05 • กริยา วาจก และโครงสร้างประโยค" : "SECTION 05 • VERBAL MORPHOLOGY, VOICE & CLAUSE SYNTAX"}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold text-ink">
          {isTh ? "กาล กรรมวาจก ปรบท คำถาม และตัวเลข" : "Tense, Passive Voice, Postpositions & Base-10 Numerals"}
        </h2>
      </div>

      {/* Tense Prefixes */}
      <div className="border border-ink/20 bg-bone p-6">
        <h3 className="font-editorial text-2xl font-bold text-ink">
          {isTh ? "อุปสรรคบอกกาล กริยาเชื่อม และการปฏิเสธ" : "Tense Prefixes, Copula & Negation"}
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.tenses.map((t) => (
            <div
              key={t.tense}
              className="flex flex-col justify-between border border-ink/15 bg-paper/45 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-editorial text-lg font-bold text-ink">
                    {t.tense}
                  </h4>
                  <div className="flex items-center gap-2">
                    {t.slug ? (
                      <Link
                        href={`/dictionary?word=${t.slug}`}
                        className="inline-flex items-center gap-1 bg-ink px-2.5 py-0.5 font-mono text-xs font-semibold text-bone hover:bg-vermilion"
                      >
                        {t.prefix}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <span className="border border-ink/25 bg-bone px-2.5 py-0.5 font-mono text-xs text-ink-muted">
                        {t.prefix}
                      </span>
                    )}
                    <span className="font-mono text-xs text-brass">{t.ipa}</span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  {t.rule}
                </p>
              </div>

              <div className="mt-4 border-l-2 border-vermilion bg-bone p-3.5">
                <MekhiaScript text={t.example.vreyan} size="sm" />
                <p className="font-editorial mt-2 text-base font-bold text-ink">
                  {t.example.vreyan}
                </p>
                <p className="font-mono text-[11px] text-brass">
                  {t.example.gloss}
                </p>
                <p className="mt-1 text-xs italic text-ink-muted">
                  &ldquo;{t.example.en}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Copula & Negative Elision */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="border border-ink/20 bg-paper/65 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-vermilion">
              {isTh
                ? `การแยกใช้กริยาเชื่อม (${data.copulaRule.form})`
                : `STRICT COPULA SEPARATION (${data.copulaRule.form})`}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              {data.copulaRule.summary}
            </p>
          </div>
          <div className="bg-ink p-4 text-bone">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-vermilion">
              {isTh ? "การลดรูปปฏิเสธอดีตกาล" : "NEGATIVE PAST ELISION"}
            </p>
            <p className="mt-1.5 font-mono text-sm">
              {data.copulaRule.negativeElision.input}{" "}
              <span className="text-vermilion">&rarr;</span>{" "}
              <strong className="text-bone">
                {data.copulaRule.negativeElision.output}
              </strong>
            </p>
            <p className="mt-1 text-xs text-bone/70">
              {data.copulaRule.negativeElision.gloss}
            </p>
          </div>
        </div>
      </div>

      {/* Passive Alignment (-eth) */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-editorial text-2xl font-bold text-ink">
            {isTh ? "โครงสร้างกรรมวาจก (-Eth)" : "Passive Alignment (-Eth)"}
          </h3>
          <Link
            href="/dictionary?word=-eth"
            className="inline-flex items-center gap-1 border border-ink px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-bone"
          >
            {isTh ? "ดู -Eth ในพจนานุกรม" : "View -Eth in Lexicon"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {data.passivePatterns.map((pattern) => (
            <div
              key={pattern.title}
              className="flex flex-col justify-between border border-ink/15 bg-paper/45 p-5"
            >
              <div>
                <h4 className="font-editorial text-lg font-bold text-ink">
                  {pattern.title}
                </h4>
                <p className="mt-2 bg-ink px-2.5 py-1 font-mono text-[11px] text-bone">
                  {pattern.formula}
                </p>
                <p className="font-editorial mt-3 text-base font-bold text-ink">
                  {pattern.vreyan}
                </p>
                <p className="font-mono text-[11px] text-brass">
                  {pattern.gloss}
                </p>
                <p className="mt-1 text-xs italic text-ink-soft">
                  &ldquo;{pattern.en}&rdquo;
                </p>
              </div>
              <p className="mt-3 border-t border-ink/12 pt-2.5 text-[11px] leading-relaxed text-ink-muted">
                {pattern.note}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Postpositions, Interrogatives & Base-10 Numerals */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-4">
          <h3 className="font-editorial text-2xl font-bold text-ink">
            {isTh ? "ปรบท คำถาม และเลขฐานสิบ" : "Postpositions, Question Words & Base-10 Numerals"}
          </h3>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Clause syntax subsystems"
          >
            {(
              [
                {
                  id: "postpositions",
                  label: isTh ? "ปรบทบอกตำแหน่ง" : "Postpositions",
                },
                {
                  id: "interrogatives",
                  label: isTh ? "คำถาม (วางตรงตำแหน่งคำตอบ)" : "Question Words (In-Situ)",
                },
                {
                  id: "numerals",
                  label: isTh ? "เลขฐานสิบ" : "Base-10 Numerals",
                },
              ] as const
            ).map(({ id, label }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(id)}
                  className={`border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    isSelected
                      ? "border-ink bg-ink text-bone"
                      : "border-ink/20 bg-paper/50 text-ink-soft hover:border-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Postpositions */}
        {activeTab === "postpositions" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.postpositions.map((pp) => (
              <div
                key={pp.form}
                className="border border-ink/15 bg-paper/45 p-4"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-editorial text-xl font-bold text-ink">
                    {pp.form}
                  </span>
                  <span className="font-mono text-xs text-brass">{pp.ipa}</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-ink-soft">
                  {pp.meaning}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-muted">
                  {pp.usage}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Interrogatives */}
        {activeTab === "interrogatives" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {data.interrogatives.map((wh) => (
              <div
                key={wh.form}
                className="border border-ink/15 bg-paper/45 p-4"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-editorial text-2xl font-bold text-vermilion">
                    {wh.form}
                  </span>
                  <span className="font-mono text-xs text-brass">{wh.ipa}</span>
                </div>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-ink">
                  {wh.meaning}
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink-soft">
                  {wh.example}
                </p>
                <p className="mt-0.5 text-[11px] italic text-ink-muted">
                  &ldquo;{wh.en}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Base-10 Numerals */}
        {activeTab === "numerals" && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {data.numerals.digits.map((d) => (
                <div
                  key={d.value}
                  className="flex items-center justify-between border border-ink/15 bg-paper/45 px-3.5 py-2.5"
                >
                  <span className="font-mono text-sm font-bold text-vermilion">
                    {d.value}
                  </span>
                  <div className="text-right">
                    <p className="font-editorial text-lg font-bold text-ink">
                      {d.form}
                    </p>
                    <p className="font-mono text-[10px] text-brass">{d.ipa}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:col-span-8">
                {data.numerals.multipliers.map((m) => (
                  <div
                    key={m.value}
                    className="border border-ink/20 bg-bone p-3 text-center"
                  >
                    <p className="font-mono text-xs font-bold text-vermilion">
                      {m.value}
                    </p>
                    <p className="font-editorial mt-1 text-lg font-bold text-ink">
                      {m.form}
                    </p>
                    <p className="font-mono text-[10px] text-brass">{m.ipa}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-center bg-ink p-4 text-bone lg:col-span-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion">
                  {isTh
                    ? `ปัจจัยเลขลำดับที่: ${data.numerals.ordinalSuffix}`
                    : `ORDINAL SUFFIX: ${data.numerals.ordinalSuffix}`}
                </p>
                <p className="mt-2 font-mono text-xs text-bone/85">
                  {data.numerals.ordinalExample}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
