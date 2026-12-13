"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { MekhiaScriptChart } from "@/components/grammar/MekhiaScriptChartSection";
import type { Locale } from "@/lib/i18n/LocaleContext";
import type { GrammarReferenceData } from "@/types/grammar";

interface OrthographySectionProps {
  data: GrammarReferenceData["orthography"];
  locale: Locale;
}

export function OrthographySection({ data, locale }: OrthographySectionProps) {
  const isTh = locale === "th";
  const holBasMarks = data.marks.filter(
    (m) => m.category === "Hol Bas (Punctuation)"
  );
  const specializedMarks = data.marks.filter(
    (m) => m.category === "Specialized Mark"
  );

  return (
    <section id="orthography" className="scroll-mt-20 space-y-6">
      <div className="border-b border-ink/25 pb-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
          {isTh ? "บทที่ 03 • อักษรเมเคียและอักขรวิธี" : "SECTION 03 • MEKHIA ABUGIDA & ORTHOGRAPHY"}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold text-ink">
          {isTh ? "กลไกอักษรเมเคียและเครื่องหมายวรรคตอน" : "Script Mechanics, Hol Bas & Specialized Marks"}
        </h2>
      </div>

      {/* Complete Mekhia Glyph Chart & Live Sandbox */}
      <MekhiaScriptChart locale={locale} />

      {/* Syllable Templates */}
      <div className="grid grid-cols-2 divide-x divide-y divide-ink/15 border border-ink/20 bg-paper/50 sm:grid-cols-4 sm:divide-y-0">
        {data.syllableTemplates.map((tpl) => (
          <div key={tpl.template} className="p-4 text-center">
            <span className="font-mono text-xl font-bold tracking-widest text-vermilion">
              {tpl.template}
            </span>
            <p className="mt-1 text-xs font-semibold text-ink">{tpl.label}</p>
            <p className="mt-1 font-editorial text-sm italic text-ink-muted">
              {tpl.example}
            </p>
          </div>
        ))}
      </div>

      {/* Orthography Rules */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {data.rules.map((rule) => (
          <div
            key={rule.id}
            className="flex flex-col justify-between border border-ink/20 bg-bone p-5"
          >
            <div>
              <h3 className="font-editorial text-xl font-bold text-ink">
                {rule.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                {rule.summary}
              </p>
            </div>
            <div className="mt-4 space-y-2 border-t border-ink/12 pt-3">
              {rule.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="border border-ink/12 bg-paper/60 px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1.5 font-mono">
                    <span className="text-ink-soft">{ex.input}</span>
                    <ArrowRight className="h-3 w-3 text-vermilion" />
                    <span className="font-bold text-ink">{ex.output}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-muted">{ex.note}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Hol Bas & Specialized Marks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            title: isTh ? "เครื่องหมายวรรคตอน (Hol Bas)" : "Hol Bas (Punctuation Marks)",
            items: holBasMarks,
          },
          {
            title: isTh ? "เครื่องหมายเฉพาะทาง (Specialized Marks)" : "Specialized Structural Marks",
            items: specializedMarks,
          },
        ].map((group) => (
          <div key={group.title} className="border border-ink/20 bg-bone">
            <div className="border-b border-ink/20 bg-ink px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-bone">
              {group.title}
            </div>
            <div className="divide-y divide-ink/12">
              {group.items.map((mark) => (
                <div
                  key={mark.name}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-editorial text-lg font-bold text-ink">
                      {mark.name}
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      {mark.function}
                    </p>
                    {mark.example && (
                      <p className="mt-1.5 font-mono text-[11px] text-brass">
                        e.g. {mark.example}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 border border-ink/15 bg-paper/60 px-3 py-2 text-ink">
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
