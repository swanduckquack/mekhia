"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, Info, Layers } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { GrammarReferenceData } from "@/types/grammar";

interface PronounsAndNpSectionProps {
  data: GrammarReferenceData["pronounsAndNp"];
}

export function PronounsAndNpSection({ data }: PronounsAndNpSectionProps) {
  const [speaker, setSpeaker] = useState<"Royal" | "Commoner">("Royal");
  const [addressee, setAddressee] = useState<"Royal" | "Commoner">("Royal");
  const [activeSlot, setActiveSlot] = useState<number>(1);

  const activeAxis =
    data.socialAxes.find(
      (row) => row.speaker === speaker && row.addressee === addressee
    ) ?? data.socialAxes[0];

  const selectedSlot =
    data.npSlots.find((s) => s.slot === activeSlot) ?? data.npSlots[0];

  return (
    <section id="pronouns-np" className="scroll-mt-24 space-y-6">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
        <Crown className="h-3.5 w-3.5 text-gold" />
        <span>Section 04 &bull; Sociolinguistic Pronouns &amp; Noun Phrase</span>
      </div>

      {/* Interactive 4-Way Social Axis Register Switcher */}
      <div className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment sm:text-2xl">
              Sociolinguistic Pronoun Matrix
            </h2>
            <p className="mt-1 text-sm text-parchment-muted">
              First- and second-person pronouns encode the relative social rank
              between speaker and addressee. Select a register axis below.
            </p>
          </div>

          {/* Interactive Register Switcher */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gold/25 bg-obsidian/90 p-3">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-parchment-muted">
                Speaker:
              </span>
              {(["Royal", "Commoner"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSpeaker(role)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                    speaker === role
                      ? "bg-gold/25 text-gold-soft border border-gold/50"
                      : "text-parchment-muted hover:text-parchment border border-transparent"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <span className="text-gold/50" aria-hidden="true">
              &rarr;
            </span>

            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-parchment-muted">
                Addressee:
              </span>
              {(["Royal", "Commoner"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setAddressee(role)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                    addressee === role
                      ? "bg-celestial/25 text-celestial-soft border border-celestial/50"
                      : "text-parchment-muted hover:text-parchment border border-transparent"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Axis Spotlight */}
        <div className="mt-5 rounded-xl border border-gold/30 bg-gradient-to-r from-gold/10 via-obsidian/90 to-celestial/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-sm font-semibold tracking-[0.14em] text-gold-soft uppercase">
              Active Axis: {activeAxis.label}
            </span>
            <span className="font-mono text-xs text-celestial-soft">
              Pluralizer: {data.pluralizerPrefix}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-parchment-muted">
            {activeAxis.registerNote}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-obsidian/85 p-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-muted">
                  1SG (I) / 1PL (We)
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold text-parchment">
                    {activeAxis.firstSingular.form}
                  </span>
                  <span className="font-mono text-xs text-celestial-soft">
                    {activeAxis.firstSingular.ipa}
                  </span>
                  <span className="text-xs text-parchment-muted">
                    / {activeAxis.firstPlural}
                  </span>
                </div>
              </div>
              <div className="text-gold">
                <MekhiaScript text={activeAxis.firstSingular.form} size="sm" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-obsidian/85 p-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-muted">
                  2SG (You) / 2PL (You all)
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold text-parchment">
                    {activeAxis.secondSingular.form}
                  </span>
                  <span className="font-mono text-xs text-celestial-soft">
                    {activeAxis.secondSingular.ipa}
                  </span>
                  <span className="text-xs text-parchment-muted">
                    / {activeAxis.secondPlural}
                  </span>
                </div>
              </div>
              <div className="text-gold">
                <MekhiaScript text={activeAxis.secondSingular.form} size="sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Full 4-Way Social Axis Table */}
        <div className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-obsidian/70">
          <table className="w-full min-w-[580px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.14em] text-parchment-muted">
                <th className="px-4 py-3">Social Axis</th>
                <th className="px-4 py-3">1SG</th>
                <th className="px-4 py-3">2SG</th>
                <th className="px-4 py-3">1PL (Si-)</th>
                <th className="px-4 py-3">2PL (Si-)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {data.socialAxes.map((row) => {
                const isSelected = row.id === activeAxis.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setSpeaker(row.speaker);
                      setAddressee(row.addressee);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-gold/12" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-parchment">
                      {row.label}
                    </td>
                    <td className="px-4 py-3">
                      {row.firstSingular.slug ? (
                        <Link
                          href={`/dictionary?word=${row.firstSingular.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-display font-semibold text-gold-soft hover:underline"
                        >
                          {row.firstSingular.form}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ) : (
                        <span className="font-display font-semibold text-parchment">
                          {row.firstSingular.form}
                        </span>
                      )}
                      <span className="ml-1.5 font-mono text-[11px] text-celestial-soft">
                        {row.firstSingular.ipa}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-display font-semibold text-parchment">
                        {row.secondSingular.form}
                      </span>
                      <span className="ml-1.5 font-mono text-[11px] text-celestial-soft">
                        {row.secondSingular.ipa}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-parchment-muted">
                      {row.firstPlural}
                    </td>
                    <td className="px-4 py-3 font-mono text-parchment-muted">
                      {row.secondPlural}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Third-Person Pronouns + Non-Pro-Drop Callout */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8">
            {data.thirdPerson.map((p) => (
              <div
                key={p.form}
                className="rounded-xl border border-white/10 bg-obsidian/75 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-gold-soft">
                    {p.form}
                  </span>
                  <span className="font-mono text-[11px] text-celestial-soft">
                    PL: {p.plural}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-parchment-muted">
                  {p.ipa}
                </p>
                <p className="mt-2 text-xs text-parchment">{p.meaning}</p>
                <p className="mt-1 text-[11px] text-parchment-muted">
                  {p.note}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-celestial/30 bg-celestial/10 p-4 lg:col-span-4">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-celestial-soft">
              <Info className="h-3.5 w-3.5 text-gold" />
              <span>Mandatory Non-Pro-Drop</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
              {data.nonProDropRule}
            </p>
          </div>
        </div>
      </div>

      {/* Complex Noun Phrase 5-Slot Linear Formula */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-panel/85 p-6">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-gold-soft">
          <Layers className="h-3.5 w-3.5" />
          <span>Complex Noun Phrase 5-Slot Linear Formula</span>
        </div>
        <h3 className="font-display mt-2 text-xl font-semibold tracking-[0.08em] text-parchment">
          Interactive Glossed Breakdown
        </h3>
        <p className="mt-1 text-sm text-parchment-muted">
          Click any slot in the formula to inspect its syntactic role and
          classifier agreement.
        </p>

        {/* 5-Slot Interactive Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {data.npSlots.map((slot) => {
            const isSelected = slot.slot === activeSlot;
            return (
              <button
                key={slot.slot}
                type="button"
                onClick={() => setActiveSlot(slot.slot)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-gold bg-gold/15 shadow-[0_0_20px_rgba(212,175,55,0.16)]"
                    : "border-white/10 bg-obsidian/75 hover:border-gold/40"
                }`}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-celestial-soft">
                  Slot 0{slot.slot}
                </span>
                <span className="mt-1 text-xs font-medium text-parchment-muted">
                  {slot.role}
                </span>
                <div className="mt-3 text-gold">
                  <MekhiaScript text={slot.exampleWord} size="sm" />
                </div>
                <span className="font-display mt-2 text-lg font-bold text-parchment">
                  {slot.exampleWord}
                </span>
                <span className="font-mono text-[11px] text-gold-soft">
                  {slot.exampleGloss}
                </span>
              </button>
            );
          })}
        </div>

        {/* Slot Inspector + Full Translation */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-obsidian/80 p-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold-soft">
                Slot {selectedSlot.slot}: {selectedSlot.role}
              </span>
              {selectedSlot.slug && (
                <Link
                  href={`/dictionary?word=${selectedSlot.slug}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-celestial-soft hover:text-gold-soft"
                >
                  Open in Dictionary
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <p className="mt-2 font-mono text-xs text-celestial-soft">
              {selectedSlot.options}
            </p>
            <p className="mt-1.5 text-sm text-parchment-muted">
              {selectedSlot.notes}
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 md:col-span-5 md:border-l md:border-t-0 md:pl-5 md:pt-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-parchment-muted">
              Full Clause Phrase
            </p>
            <p className="font-display mt-1 text-base font-semibold text-parchment">
              {data.npExampleFull.vreyan}
            </p>
            <p className="font-mono text-[11px] text-celestial-soft">
              {data.npExampleFull.gloss}
            </p>
            <p className="mt-1 text-sm italic text-gold-soft">
              &ldquo;{data.npExampleFull.en}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
