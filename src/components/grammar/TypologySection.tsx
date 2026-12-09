"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { Locale } from "@/lib/i18n/LocaleContext";
import type { GrammarReferenceData } from "@/types/grammar";

interface TypologySectionProps {
  data: GrammarReferenceData["typology"];
  locale: Locale;
}

export function TypologySection({ data, locale }: TypologySectionProps) {
  const isTh = locale === "th";

  return (
    <section id="typology" className="scroll-mt-20 space-y-6">
      <div className="border-b border-ink/25 pb-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
          {isTh ? "บทที่ 01 • ลักษณะภาษาและสายตระกูล" : "SECTION 01 • TYPOLOGY & GENEALOGY"}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold text-ink">
          {isTh ? "โครงสร้างประเภทภาษาและสายตระกูลคูดุล" : "Typological Profile & Stemmatic Lineage"}
        </h2>
      </div>

      {/* Typological Badges */}
      <div className="grid grid-cols-1 divide-y divide-ink/15 border border-ink/20 bg-paper/45 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
        {data.badges.map((badge) => (
          <div
            key={badge.label}
            className="border-b border-ink/12 p-4 last:border-b-0"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
              {badge.category}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{badge.label}</p>
          </div>
        ))}
      </div>

      {/* Stemmatic Lineage Timeline */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/15 pb-3">
          <h3 className="font-editorial text-2xl font-bold text-ink">
            {isTh ? "ลำดับสายตระกูลภาษา (Stemmatic Lineage)" : "Stemmatic Lineage"}
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
            KUDUL PHYLUM
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-4">
          {data.lineage.map((node, index) => {
            const isLast = index === data.lineage.length - 1;
            const isLiving = node.status === "Living";

            return (
              <div key={node.id} className="relative flex flex-col">
                <div
                  className={`flex h-full flex-col justify-between border p-4 ${
                    isLiving
                      ? "border-ink bg-ink text-bone"
                      : "border-ink/20 bg-paper/50 text-ink"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                          isLiving ? "text-vermilion" : "text-ink-muted"
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span
                        className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                          isLiving
                            ? "border-vermilion bg-vermilion text-bone"
                            : "border-ink/25 text-ink-muted"
                        }`}
                      >
                        {node.status}
                      </span>
                    </div>

                    {node.vreyanName && (
                      <div className="mt-3">
                        <MekhiaScript text={node.vreyanName} size="sm" />
                      </div>
                    )}

                    <h4 className="font-editorial mt-2 text-lg font-bold leading-snug">
                      {node.name}
                    </h4>
                    <p
                      className={`mt-0.5 font-mono text-[10px] ${
                        isLiving ? "text-brass-soft" : "text-brass"
                      }`}
                    >
                      {node.era}
                    </p>
                    <p
                      className={`mt-2.5 text-xs leading-relaxed ${
                        isLiving ? "text-bone/75" : "text-ink-soft"
                      }`}
                    >
                      {node.notes}
                    </p>
                  </div>
                </div>

                {!isLast && (
                  <div
                    className="my-1 flex justify-center text-vermilion lg:absolute lg:-right-3.5 lg:top-1/2 lg:my-0 lg:-translate-y-1/2 lg:z-10"
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-4 w-4 rotate-90 lg:rotate-0" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
