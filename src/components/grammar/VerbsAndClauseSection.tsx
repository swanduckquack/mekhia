"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Hash,
  HelpCircle,
  Workflow,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { GrammarReferenceData } from "@/types/grammar";

interface VerbsAndClauseSectionProps {
  data: GrammarReferenceData["verbsAndClause"];
}

type ClauseSubTab = "postpositions" | "interrogatives" | "numerals";

export function VerbsAndClauseSection({ data }: VerbsAndClauseSectionProps) {
  const [activeTab, setActiveTab] = useState<ClauseSubTab>("postpositions");

  return (
    <section id="verbs-clause" className="scroll-mt-24 space-y-6">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
        <Workflow className="h-3.5 w-3.5 text-gold" />
        <span>Section 05 &bull; Verbal Morphology, Voice &amp; Clause Syntax</span>
      </div>

      {/* Tense & Hiatus Formulas */}
      <div className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-6">
        <h2 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment sm:text-2xl">
          Tense Prefixes, Copula &amp; Negation
        </h2>
        <p className="mt-1 text-sm text-parchment-muted">
          Finite verbs attach agglutinative tense prefixes directly to the bare
          infinitive root without person agreement.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.tenses.map((t) => (
            <div
              key={t.tense}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-obsidian/75 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-parchment">
                    {t.tense}
                  </h3>
                  <div className="flex items-center gap-2">
                    {t.slug ? (
                      <Link
                        href={`/dictionary?word=${t.slug}`}
                        className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-gold-soft hover:bg-gold/25"
                      >
                        {t.prefix}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-parchment-muted">
                        {t.prefix}
                      </span>
                    )}
                    <span className="font-mono text-xs text-celestial-soft">
                      {t.ipa}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
                  {t.rule}
                </p>
              </div>

              <div className="mt-4 rounded-lg border border-white/8 bg-obsidian-panel/90 p-3.5">
                <div className="text-gold/85">
                  <MekhiaScript text={t.example.vreyan} size="sm" />
                </div>
                <p className="font-display mt-2 text-sm font-semibold text-parchment">
                  {t.example.vreyan}
                </p>
                <p className="font-mono text-[11px] text-celestial-soft">
                  {t.example.gloss}
                </p>
                <p className="mt-1 text-xs italic text-parchment-muted">
                  &ldquo;{t.example.en}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Copula Separation & Negative Elision */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-celestial/25 bg-celestial/10 p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-celestial-soft">
              Strict Copula Separation ({data.copulaRule.form})
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-parchment-muted">
              {data.copulaRule.summary}
            </p>
          </div>
          <div className="rounded-xl border border-gold/25 bg-gold/10 p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-soft">
              Negative Past Elision
            </p>
            <p className="mt-1.5 font-mono text-sm text-parchment">
              {data.copulaRule.negativeElision.input}{" "}
              <span className="text-gold">&rarr;</span>{" "}
              <strong className="text-gold-soft">
                {data.copulaRule.negativeElision.output}
              </strong>
            </p>
            <p className="mt-1 text-xs text-parchment-muted">
              {data.copulaRule.negativeElision.gloss}
            </p>
          </div>
        </div>
      </div>

      {/* Passive Alignment (-eth) */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-panel/85 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-[0.08em] text-parchment">
              Passive Voice Alignment (-Eth)
            </h3>
            <p className="mt-1 text-sm text-parchment-muted">
              Suffixing <span className="font-mono text-gold-soft">-eth</span>{" "}
              promotes the patient to subject position and triggers stem-final
              voicing or dental dissimilation.
            </p>
          </div>
          <Link
            href="/dictionary?word=-eth"
            className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 font-mono text-xs text-gold-soft hover:bg-gold/20"
          >
            View -Eth in Dictionary
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {data.passivePatterns.map((pattern) => (
            <div
              key={pattern.title}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-obsidian/75 p-5"
            >
              <div>
                <h4 className="font-display text-base font-semibold text-gold-soft">
                  {pattern.title}
                </h4>
                <p className="mt-1.5 rounded-md border border-white/10 bg-obsidian-panel px-2.5 py-1 font-mono text-[11px] text-celestial-soft">
                  {pattern.formula}
                </p>
                <p className="mt-3 font-display text-sm font-semibold text-parchment">
                  {pattern.vreyan}
                </p>
                <p className="font-mono text-[11px] text-parchment-muted">
                  {pattern.gloss}
                </p>
                <p className="mt-1 text-xs italic text-parchment">
                  &ldquo;{pattern.en}&rdquo;
                </p>
              </div>
              <p className="mt-3 border-t border-white/8 pt-2.5 text-[11px] leading-relaxed text-parchment-muted">
                {pattern.note}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Postpositions, Interrogatives & Base-10 Numerals */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-panel/85 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h3 className="font-display text-xl font-semibold tracking-[0.08em] text-parchment">
            Clause Particles &amp; Base-10 Numerals
          </h3>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Clause syntax subsystems"
          >
            {(
              [
                { id: "postpositions", label: "Spatial Postpositions", icon: Compass },
                { id: "interrogatives", label: "Wh-In-Situ", icon: HelpCircle },
                { id: "numerals", label: "Base-10 Numerals", icon: Hash },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-all ${
                    isSelected
                      ? "border-gold bg-gold/20 text-gold-soft"
                      : "border-white/12 bg-obsidian text-parchment-muted hover:border-gold/40 hover:text-parchment"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Spatial Postpositions */}
        {activeTab === "postpositions" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.postpositions.map((pp) => (
              <div
                key={pp.form}
                className="rounded-xl border border-white/10 bg-obsidian/75 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-gold-soft">
                    {pp.form}
                  </span>
                  <span className="font-mono text-xs text-celestial-soft">
                    {pp.ipa}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-parchment">
                  {pp.meaning}
                </p>
                <p className="mt-1 font-mono text-[11px] text-parchment-muted">
                  {pp.usage}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Wh-In-Situ Interrogatives */}
        {activeTab === "interrogatives" && (
          <div className="mt-5 space-y-3">
            <p className="text-xs text-parchment-muted">
              Vreyan interrogatives remain{" "}
              <strong className="text-parchment">in-situ</strong> (in the exact
              SVO slot of the constituent being questioned) and close with{" "}
              <span className="font-mono text-gold-soft">Lokh Bas</span> (?).
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {data.interrogatives.map((wh) => (
                <div
                  key={wh.form}
                  className="rounded-xl border border-white/10 bg-obsidian/75 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-gold-soft">
                      {wh.form}
                    </span>
                    <span className="font-mono text-xs text-celestial-soft">
                      {wh.ipa}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-parchment">
                    {wh.meaning}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-parchment-muted">
                    {wh.example}
                  </p>
                  <p className="mt-0.5 text-[11px] italic text-celestial-soft">
                    &ldquo;{wh.en}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Base-10 Numerals */}
        {activeTab === "numerals" && (
          <div className="mt-5 space-y-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-celestial">
                Base Digits (0–9)
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {data.numerals.digits.map((d) => (
                  <div
                    key={d.value}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-obsidian/75 px-3.5 py-2.5"
                  >
                    <span className="font-mono text-sm font-bold text-gold-soft">
                      {d.value}
                    </span>
                    <div className="text-right">
                      <p className="font-display text-sm font-semibold text-parchment">
                        {d.form}
                      </p>
                      <p className="font-mono text-[10px] text-celestial-soft">
                        {d.ipa}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-celestial">
                  Decimal Multipliers (10 – 1,000,000)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {data.numerals.multipliers.map((m) => (
                    <div
                      key={m.value}
                      className="rounded-lg border border-gold/20 bg-obsidian/80 p-3 text-center"
                    >
                      <p className="font-mono text-xs text-gold-soft">
                        {m.value}
                      </p>
                      <p className="font-display mt-1 text-sm font-semibold text-parchment">
                        {m.form}
                      </p>
                      <p className="font-mono text-[10px] text-celestial-soft">
                        {m.ipa}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-center rounded-xl border border-gold/25 bg-gold/10 p-4 lg:col-span-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-soft">
                  Ordinal Suffix: {data.numerals.ordinalSuffix}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
                  Attach{" "}
                  <span className="font-mono text-parchment">
                    {data.numerals.ordinalSuffix}
                  </span>{" "}
                  directly to any cardinal numeral to form an ordinal:
                </p>
                <p className="mt-2 font-mono text-xs text-celestial-soft">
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
