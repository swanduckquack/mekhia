"use client";

import React from "react";
import { ArrowRight, Feather } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { GrammarReferenceData } from "@/types/grammar";

interface OrthographySectionProps {
  data: GrammarReferenceData["orthography"];
}

export function OrthographySection({ data }: OrthographySectionProps) {
  const holBasMarks = data.marks.filter(
    (m) => m.category === "Hol Bas (Punctuation)"
  );
  const specializedMarks = data.marks.filter(
    (m) => m.category === "Specialized Mark"
  );

  return (
    <section id="orthography" className="scroll-mt-24 space-y-6">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
        <Feather className="h-3.5 w-3.5 text-gold" />
        <span>Section 03 &bull; Mekhia Abugida &amp; Orthography</span>
      </div>

      {/* Syllable Templates & Script Mechanics */}
      <div className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-6">
        <h2 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment sm:text-2xl">
          Mekhia Script Mechanics
        </h2>
        <p className="mt-1 text-sm text-parchment-muted">
          Canonical syllable structures, vowel hiatus resolution, and
          cross-morpheme voicing assimilation.
        </p>

        {/* Syllable Templates */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.syllableTemplates.map((tpl) => (
            <div
              key={tpl.template}
              className="rounded-xl border border-white/10 bg-obsidian/80 p-3.5 text-center"
            >
              <span className="font-mono text-lg font-bold tracking-widest text-gold-soft">
                {tpl.template}
              </span>
              <p className="mt-1 text-[11px] font-medium text-celestial-soft">
                {tpl.label}
              </p>
              <p className="mt-1 font-display text-xs text-parchment-muted">
                {tpl.example}
              </p>
            </div>
          ))}
        </div>

        {/* Orthography Rules */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {data.rules.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-obsidian/70 p-5"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-parchment">
                  {rule.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
                  {rule.summary}
                </p>
              </div>
              <div className="mt-4 space-y-2 border-t border-white/8 pt-3">
                {rule.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-white/8 bg-obsidian-panel/90 px-3 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-parchment">
                      <span className="text-celestial-soft">{ex.input}</span>
                      <ArrowRight className="h-3 w-3 text-gold/70" />
                      <span className="font-semibold text-gold-soft">
                        {ex.output}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-parchment-muted">
                      {ex.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hol Bas & Specialized Marks Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            title: "Hol Bas (Punctuation Marks)",
            subtitle: "Clause-final and quotation delimiters in Mekhia prose.",
            items: holBasMarks,
          },
          {
            title: "Specialized Structural Marks",
            subtitle:
              "Morphological, reduplicative, and cluster-binding diacritics.",
            items: specializedMarks,
          },
        ].map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-white/10 bg-obsidian-panel/85 p-6"
          >
            <h3 className="font-display text-lg font-semibold tracking-[0.08em] text-parchment">
              {group.title}
            </h3>
            <p className="mt-1 text-xs text-parchment-muted">
              {group.subtitle}
            </p>

            <div className="mt-4 divide-y divide-white/8 overflow-hidden rounded-xl border border-white/10 bg-obsidian/70">
              {group.items.map((mark) => (
                <div
                  key={mark.name}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-sm font-semibold text-gold-soft">
                        {mark.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-parchment-muted">
                      {mark.function}
                    </p>
                    {mark.example && (
                      <p className="mt-1.5 font-mono text-[11px] text-celestial-soft">
                        e.g. {mark.example}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 rounded-lg border border-gold/20 bg-obsidian-panel px-3 py-2 text-gold">
                    <MekhiaScript text={mark.vreyanPreview} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
