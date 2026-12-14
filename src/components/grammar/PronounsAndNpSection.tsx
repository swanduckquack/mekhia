"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { Locale } from "@/lib/i18n/LocaleContext";
import type { GrammarReferenceData } from "@/types/grammar";

interface PronounsAndNpSectionProps {
  data: GrammarReferenceData["pronounsAndNp"];
  locale: Locale;
}

export function PronounsAndNpSection({
  data,
  locale,
}: PronounsAndNpSectionProps) {
  const isTh = locale === "th";
  const [speaker, setSpeaker] = useState<"Royal" | "Commoner">("Royal");
  const [addressee, setAddressee] = useState<"Royal" | "Commoner">("Royal");
  const [activeSlot, setActiveSlot] = useState<number>(1);

  const activeAxis =
    data.socialAxes.find(
      (row) => row.speaker === speaker && row.addressee === addressee
    ) ?? data.socialAxes[0];

  const selectedSlot =
    data.npSlots.find((s) => s.slot === activeSlot) ?? data.npSlots[0];

  const roleLabel = (role: "Royal" | "Commoner") =>
    isTh ? (role === "Royal" ? "ราชวงศ์" : "สามัญชน") : role;

  return (
    <section id="pronouns-np" className="scroll-mt-20 space-y-6">
      <div className="border-b border-ink/25 pb-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
          {isTh ? "บทที่ 04 • สรรพนามตามชนชั้นและนามวลี" : "SECTION 04 • PRONOUN MATRIX & NOUN PHRASE"}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold text-ink">
          {isTh ? "ตารางสรรพนาม ๔ แกนสังคมและโครงสร้างนามวลี" : "Sociolinguistic Pronouns & 5-Slot Noun Phrase"}
        </h2>
      </div>

      {/* Pronoun Register Switcher */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h3 className="font-editorial text-2xl font-bold text-ink">
              {isTh ? "ตัวเลือกแกนระดับภาษา (ผู้พูด → ผู้ฟัง)" : "Interactive Register Axis"}
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              {isTh
                ? "เลือกฐานันดรของผู้พูดและผู้ฟังเพื่อดูรูปสรรพนามบุรุษที่ ๑ และ ๒ ที่ถูกต้อง"
                : "Select speaker and addressee rank to highlight the exact 1SG / 2SG forms."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border border-ink/25 bg-paper px-3.5 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                {isTh ? "ผู้พูด:" : "Speaker:"}
              </span>
              {(["Royal", "Commoner"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSpeaker(role)}
                  className={`px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    speaker === role
                      ? "bg-ink text-bone"
                      : "bg-bone text-ink-soft hover:bg-paper-deep"
                  }`}
                >
                  {roleLabel(role)}
                </button>
              ))}
            </div>

            <span className="font-mono text-vermilion" aria-hidden="true">
              &rarr;
            </span>

            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                {isTh ? "ผู้ฟัง:" : "Addressee:"}
              </span>
              {(["Royal", "Commoner"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setAddressee(role)}
                  className={`px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    addressee === role
                      ? "bg-vermilion text-bone"
                      : "bg-bone text-ink-soft hover:bg-paper-deep"
                  }`}
                >
                  {roleLabel(role)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Axis Spotlight */}
        <div className="mt-5 border-l-4 border-l-vermilion border border-ink/25 bg-paper/65 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">
              {activeAxis.label}
            </span>
            <span className="font-mono text-[11px] text-brass">
              {isTh ? "อุปสรรคพหูพจน์:" : "Pluralizer:"} {data.pluralizerPrefix}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-ink-soft">{activeAxis.registerNote}</p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between border border-ink/15 bg-bone p-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  {isTh ? "ฉัน / พวกเรา (บุรุษที่ ๑)" : "I / We (1st Person)"}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-editorial text-2xl font-bold text-ink">
                    {activeAxis.firstSingular.form}
                  </span>
                  <span className="font-ipa text-xs text-brass">
                    {activeAxis.firstSingular.ipa}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    / {activeAxis.firstPlural}
                  </span>
                </div>
              </div>
              <MekhiaScript text={activeAxis.firstSingular.form} ipa={activeAxis.firstSingular.ipa} size="sm" />
            </div>

            <div className="flex items-center justify-between border border-ink/15 bg-bone p-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  {isTh ? "คุณ / พวกคุณ (บุรุษที่ ๒)" : "You / You All (2nd Person)"}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-editorial text-2xl font-bold text-ink">
                    {activeAxis.secondSingular.form}
                  </span>
                  <span className="font-ipa text-xs text-brass">
                    {activeAxis.secondSingular.ipa}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    / {activeAxis.secondPlural}
                  </span>
                </div>
              </div>
              <MekhiaScript text={activeAxis.secondSingular.form} ipa={activeAxis.secondSingular.ipa} size="sm" />
            </div>
          </div>
        </div>

        {/* 4-Way Table */}
        <div className="mt-5 overflow-x-auto border border-ink/20">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-ink/20 bg-ink font-mono text-[10px] uppercase tracking-[0.14em] text-bone">
                <th className="px-4 py-3">{isTh ? "แกนสังคม" : "Social Axis"}</th>
                <th className="px-4 py-3">{isTh ? "ฉัน (เอกพจน์)" : "I (Singular)"}</th>
                <th className="px-4 py-3">{isTh ? "คุณ (เอกพจน์)" : "You (Singular)"}</th>
                <th className="px-4 py-3">{isTh ? "พวกเรา (Si-)" : "We (Si-)"}</th>
                <th className="px-4 py-3">{isTh ? "พวกคุณ (Si-)" : "You All (Si-)"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/12">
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
                      isSelected ? "bg-paper font-semibold" : "hover:bg-paper/45"
                    }`}
                  >
                    <td className="px-4 py-3 text-ink">{row.label}</td>
                    <td className="px-4 py-3">
                      {row.firstSingular.slug ? (
                        <Link
                          href={`/dictionary?word=${row.firstSingular.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-editorial text-base font-bold text-vermilion hover:underline"
                        >
                          {row.firstSingular.form}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ) : (
                        <span className="font-editorial text-base font-bold text-ink">
                          {row.firstSingular.form}
                        </span>
                      )}
                      <span className="ml-1.5 font-mono text-[11px] text-brass">
                        {row.firstSingular.ipa}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-editorial text-base font-bold text-ink">
                        {row.secondSingular.form}
                      </span>
                      <span className="ml-1.5 font-mono text-[11px] text-brass">
                        {row.secondSingular.ipa}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-soft">
                      {row.firstPlural}
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-soft">
                      {row.secondPlural}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Third Person + Non-Pro-Drop */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8">
            {data.thirdPerson.map((p) => (
              <div key={p.form} className="border border-ink/15 bg-paper/45 p-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-editorial text-xl font-bold text-ink">
                    {p.form}
                  </span>
                  <span className="font-mono text-[11px] text-vermilion">
                    {p.plural}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-brass">{p.ipa}</p>
                <p className="mt-2 text-xs font-medium text-ink">{p.meaning}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{p.note}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-center bg-ink p-4 text-bone lg:col-span-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-vermilion">
              {isTh ? "กฎห้ามละสรรพนาม (Mandatory Pronouns)" : "MANDATORY PRONOUNS (NO DROPPED SUBJECTS)"}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-bone/80">
              {data.nonProDropRule}
            </p>
          </div>
        </div>
      </div>

      {/* 5-Slot Noun Phrase Formula */}
      <div className="border border-ink/20 bg-bone p-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vermilion">
          {isTh ? "สูตรนามวลี ๕ ตำแหน่ง" : "COMPLEX NOUN PHRASE — 5-SLOT LINEAR FORMULA"}
        </p>
        <h3 className="font-editorial mt-1 text-2xl font-bold text-ink">
          {data.npExampleFull.vreyan}{" "}
          <span className="font-normal italic text-ink-muted">
            — &ldquo;{data.npExampleFull.en}&rdquo;
          </span>
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {data.npSlots.map((slot) => {
            const isSelected = slot.slot === activeSlot;
            return (
              <button
                key={slot.slot}
                type="button"
                onClick={() => setActiveSlot(slot.slot)}
                className={`flex flex-col items-start border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-bone"
                    : "border-ink/20 bg-paper/50 text-ink hover:border-ink"
                }`}
              >
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                    isSelected ? "text-vermilion" : "text-ink-muted"
                  }`}
                >
                  0{slot.slot} / {slot.role}
                </span>
                <div className="mt-3">
                  <MekhiaScript text={slot.exampleWord} size="sm" />
                </div>
                <span className="font-editorial mt-2 text-2xl font-bold">
                  {slot.exampleWord}
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    isSelected ? "text-brass-soft" : "text-brass"
                  }`}
                >
                  {slot.exampleGloss}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border border-ink/15 bg-paper/60 p-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="flex items-center gap-3">
              <span className="bg-vermilion px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-bone">
                0{selectedSlot.slot} — {selectedSlot.role}
              </span>
              {selectedSlot.slug && (
                <Link
                  href={`/dictionary?word=${selectedSlot.slug}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-ink underline hover:text-vermilion"
                >
                  {isTh ? "เปิดในพจนานุกรม" : "Open in Lexicon"}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <p className="mt-2 font-mono text-xs text-brass">
              {selectedSlot.options}
            </p>
            <p className="mt-1.5 text-sm text-ink-soft">{selectedSlot.notes}</p>
          </div>

          <div className="border-t border-ink/15 pt-4 md:col-span-5 md:border-l md:border-t-0 md:pl-5 md:pt-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              {isTh ? "ประโยคเต็ม" : "GLOSSED PHRASE"}
            </p>
            <p className="font-editorial mt-1 text-xl font-bold text-ink">
              {data.npExampleFull.vreyan}
            </p>
            <p className="font-mono text-[11px] text-brass">
              {data.npExampleFull.gloss}
            </p>
            <p className="mt-1 text-sm italic text-ink-soft">
              &ldquo;{data.npExampleFull.en}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
