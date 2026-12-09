"use client";

import React from "react";
import { ArrowRight, GitCommitHorizontal, Landmark } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { GrammarReferenceData } from "@/types/grammar";

interface TypologySectionProps {
  data: GrammarReferenceData["typology"];
}

const STATUS_STYLES: Record<string, string> = {
  Ancestral: "border-celestial/40 bg-celestial/10 text-celestial-soft",
  Branch: "border-white/20 bg-white/5 text-parchment-muted",
  Extinct: "border-rose-400/35 bg-rose-400/10 text-rose-200",
  Living: "border-gold/50 bg-gold/15 text-gold-soft",
};

export function TypologySection({ data }: TypologySectionProps) {
  return (
    <section id="typology" className="scroll-mt-24 space-y-6">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
        <Landmark className="h-3.5 w-3.5 text-gold" />
        <span>Section 01 &bull; Typology &amp; Genealogy</span>
      </div>

      {/* Typological Profile Badges */}
      <div className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-6">
        <h2 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment sm:text-2xl">
          Typological Profile
        </h2>
        <p className="mt-2 text-sm text-parchment-muted">
          Core morphosyntactic parameters defining Modern Vreyan across court
          and vernacular registers.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {data.badges.map((badge) => (
            <div
              key={badge.label}
              className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-obsidian/90 px-3.5 py-1.5"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-celestial">
                {badge.category}
              </span>
              <span className="h-3 w-px bg-gold/25" aria-hidden="true" />
              <span className="text-xs font-medium text-gold-soft">
                {badge.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Stemmatic Lineage Tree / Timeline */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-panel/80 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[0.1em] text-parchment">
              Stemmatic Lineage
            </h3>
            <p className="mt-1 text-xs text-parchment-muted">
              Five-millennium diachronic descent from Proto-Kudul to the
              standardized court tongue of Meres.
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold/80">
            Kudul Phylum
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
          {data.lineage.map((node, index) => {
            const isLast = index === data.lineage.length - 1;
            const statusClass =
              STATUS_STYLES[node.status] ?? STATUS_STYLES.Branch;

            return (
              <div key={node.id} className="relative flex flex-col">
                <div
                  className={`flex h-full flex-col justify-between rounded-xl border p-4 transition-colors ${
                    node.status === "Living"
                      ? "border-gold/45 bg-gradient-to-b from-gold/10 to-obsidian/90"
                      : "border-white/10 bg-obsidian/70"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-muted">
                        <GitCommitHorizontal className="h-3.5 w-3.5 text-gold/75" />
                        Stage 0{index + 1}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${statusClass}`}
                      >
                        {node.status}
                      </span>
                    </div>

                    {node.vreyanName && (
                      <div className="mt-3 text-gold/80">
                        <MekhiaScript text={node.vreyanName} size="sm" />
                      </div>
                    )}

                    <h4 className="font-display mt-2 text-base font-semibold text-parchment">
                      {node.name}
                    </h4>
                    <p className="mt-0.5 font-mono text-[11px] text-celestial-soft">
                      {node.era}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-parchment-muted">
                      {node.notes}
                    </p>
                  </div>
                </div>

                {!isLast && (
                  <div
                    className="my-1.5 flex justify-center text-gold/50 lg:absolute lg:-right-3.5 lg:top-1/2 lg:my-0 lg:-translate-y-1/2 lg:z-10"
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
