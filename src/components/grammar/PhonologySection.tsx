"use client";

import React, { useState } from "react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type { Locale } from "@/lib/i18n/LocaleContext";
import type {
  ConsonantPhoneme,
  GrammarReferenceData,
  VowelPhoneme,
} from "@/types/grammar";

interface PhonologySectionProps {
  data: GrammarReferenceData["phonology"];
  locale: Locale;
}

export function PhonologySection({ data, locale }: PhonologySectionProps) {
  const isTh = locale === "th";
  const [selectedVowelIpa, setSelectedVowelIpa] = useState<string>(
    data.vowels[0].ipa
  );
  const [selectedConsonantIpa, setSelectedConsonantIpa] = useState<string>("χ");

  const selectedVowel: VowelPhoneme =
    data.vowels.find((v) => v.ipa === selectedVowelIpa) ?? data.vowels[0];
  const selectedConsonant: ConsonantPhoneme =
    data.consonants.find((c) => c.ipa === selectedConsonantIpa) ??
    data.consonants[0];

  const monophthongs = data.vowels.filter((v) => v.type === "monophthong");
  const diphthongs = data.vowels.filter((v) => v.type === "diphthong");

  const heights: VowelPhoneme["height"][] = ["High", "Mid", "Low"];
  const backnesses: VowelPhoneme["backness"][] = ["Front", "Central", "Back"];

  return (
    <section id="phonology" className="scroll-mt-20 space-y-6">
      <div className="border-b border-ink/25 pb-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
          {isTh ? "บทที่ 02 • ระบบหน่วยเสียง (IPA)" : "SECTION 02 • PHONEMIC INVENTORY"}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold text-ink">
          {isTh ? "ตารางสระ สระประสม และพยัญชนะ" : "Vowels, Diphthongs & Consonant Matrix"}
        </h2>
      </div>

      {/* Vowel System */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-editorial text-2xl font-bold text-ink">
            {isTh ? "ระบบสระและสระประสม" : "Vowel Trapezoid & Diphthongs"}
          </h3>
          <span className="font-mono text-[11px] text-ink-muted">
            {isTh ? "สระเดี่ยว 5 • สระประสม 2" : "5 MONOPHTHONGS • 2 DIPHTHONGS"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-x-auto border border-ink/20">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-ink/20 bg-ink font-mono text-[10px] uppercase tracking-[0.16em] text-bone">
                    <th className="px-4 py-2.5">{isTh ? "ระดับลิ้น" : "Height"}</th>
                    {backnesses.map((b) => (
                      <th key={b} className="px-4 py-2.5 text-center">
                        {b}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/12">
                  {heights.map((height) => (
                    <tr key={height}>
                      <td className="bg-paper/60 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                        {height}
                      </td>
                      {backnesses.map((backness) => {
                        const cellVowels = monophthongs.filter(
                          (v) => v.height === height && v.backness === backness
                        );
                        return (
                          <td
                            key={`${height}-${backness}`}
                            className="px-3 py-2.5 text-center"
                          >
                            {cellVowels.length === 0 ? (
                              <span className="text-ink-muted/30">—</span>
                            ) : (
                              <div className="flex justify-center gap-2">
                                {cellVowels.map((v) => {
                                  const isActive = selectedVowel.ipa === v.ipa;
                                  return (
                                    <button
                                      key={v.ipa}
                                      type="button"
                                      onClick={() => setSelectedVowelIpa(v.ipa)}
                                      className={`border px-3 py-1.5 font-mono transition-colors ${
                                        isActive
                                          ? "border-ink bg-ink text-bone"
                                          : "border-ink/20 bg-paper/50 text-ink hover:border-ink"
                                      }`}
                                    >
                                      <span className="text-sm font-bold">
                                        {v.ipa}
                                      </span>
                                      <span
                                        className={`ml-1.5 text-[10px] ${
                                          isActive ? "text-vermilion" : "text-brass"
                                        }`}
                                      >
                                        {v.romanization}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Diphthongs */}
            <div className="flex flex-wrap items-center gap-2.5 border border-ink/20 bg-paper/55 p-3.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-vermilion">
                {isTh ? "สระประสม:" : "Diphthongs:"}
              </span>
              {diphthongs.map((d) => {
                const isActive = selectedVowel.ipa === d.ipa;
                return (
                  <button
                    key={d.ipa}
                    type="button"
                    onClick={() => setSelectedVowelIpa(d.ipa)}
                    className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors ${
                      isActive
                        ? "border-ink bg-ink text-bone"
                        : "border-ink/20 bg-bone text-ink hover:border-ink"
                    }`}
                  >
                    <span className="font-bold">{d.ipa}</span>
                    <span className={isActive ? "text-vermilion" : "text-brass"}>
                      &lt;{d.romanization}&gt;
                    </span>
                    <span className="italic opacity-75">({d.cue})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vowel Inspector */}
          <div className="flex flex-col justify-between border border-ink/25 bg-paper/60 p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="text-vermilion">{selectedVowel.type}</span>
                <span className="text-ink-muted">
                  {selectedVowel.height} / {selectedVowel.backness}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-4xl font-bold text-ink">
                  {selectedVowel.ipa}
                </span>
                <span className="font-mono text-xs text-ink-muted">
                  &lt;{selectedVowel.romanization}&gt;
                </span>
              </div>

              <p className="mt-3 text-sm text-ink-soft">
                {isTh ? "เทียบเสียง:" : "Phonetic cue:"}{" "}
                <strong className="text-ink">{selectedVowel.cue}</strong>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/15 pt-4">
              <div>
                <p className="font-editorial text-xl font-bold text-ink">
                  {selectedVowel.exampleVreyan}
                </p>
                <p className="text-xs italic text-ink-muted">
                  &ldquo;{selectedVowel.exampleGloss}&rdquo;
                </p>
              </div>
              <div className="text-ink">
                <MekhiaScript text={selectedVowel.exampleVreyan} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consonant Matrix */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h3 className="font-editorial text-2xl font-bold text-ink">
            {isTh ? "ตารางพยัญชนะ (ฐานกรณ์ × ลักษณะการออกเสียง)" : "Consonant Matrix (Place × Manner)"}
          </h3>
          <div className="inline-flex items-center gap-2 border border-ink/20 bg-paper px-3 py-1.5 font-mono text-xs">
            <span className="font-bold text-vermilion">/{selectedConsonant.ipa}/</span>
            <span className="text-ink-muted">&lt;{selectedConsonant.romanization}&gt;</span>
            <span className="text-ink-soft">
              {selectedConsonant.voiced ? "Voiced" : "Voiceless"}{" "}
              {selectedConsonant.place} {selectedConsonant.manner}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto border border-ink/20">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-ink/20 bg-ink font-mono text-[10px] uppercase tracking-[0.14em] text-bone">
                <th className="px-4 py-3">{isTh ? "ลักษณะ" : "Manner"}</th>
                {data.places.map((place) => (
                  <th key={place} className="px-3 py-3 text-center">
                    {place}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/12">
              {data.manners.map((manner) => (
                <tr key={manner}>
                  <td className="bg-paper/60 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                    {manner}
                  </td>
                  {data.places.map((place) => {
                    const items = data.consonants.filter(
                      (c) => c.manner === manner && c.place === place
                    );
                    return (
                      <td
                        key={`${manner}-${place}`}
                        className="px-2.5 py-2.5 text-center"
                      >
                        {items.length === 0 ? (
                          <span className="text-ink-muted/30">—</span>
                        ) : (
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {items.map((c) => {
                              const isSelected = selectedConsonant.ipa === c.ipa;
                              return (
                                <button
                                  key={c.ipa}
                                  type="button"
                                  onClick={() => setSelectedConsonantIpa(c.ipa)}
                                  className={`inline-flex items-baseline gap-1 border px-2 py-1 font-mono transition-colors ${
                                    isSelected
                                      ? "border-ink bg-ink text-bone"
                                      : "border-ink/15 bg-paper/45 text-ink hover:border-ink"
                                  }`}
                                >
                                  <span className="text-sm font-bold">{c.ipa}</span>
                                  {c.romanization !== c.ipa && (
                                    <span
                                      className={`text-[10px] ${
                                        isSelected ? "text-vermilion" : "text-brass"
                                      }`}
                                    >
                                      ({c.romanization})
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedConsonant.note && (
          <p className="mt-3 text-xs text-ink-soft">
            <strong className="font-mono text-vermilion">
              /{selectedConsonant.ipa}/ &lt;{selectedConsonant.romanization}&gt;:
            </strong>{" "}
            {selectedConsonant.note}
          </p>
        )}

        {/* Rhotic Minimal Pair & Archaic X */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="border border-ink/25 bg-paper/60 p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-vermilion">
              {isTh
                ? "คู่เทียบเสียงรัวลิ้นและกระดกลิ้น (Tap vs. Trill)"
                : "PHONEMIC RHOTIC CONTRAST (TAP VS. TRILL)"}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {data.rhoticContrast.contrast}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[data.rhoticContrast.left, data.rhoticContrast.right].map((item) => (
                <div
                  key={item.form}
                  className="border border-ink/20 bg-bone p-3 text-center"
                >
                  <div className="flex justify-center text-ink">
                    <MekhiaScript text={item.form} size="sm" />
                  </div>
                  <p className="font-editorial mt-2 text-xl font-bold text-ink">
                    {item.form}
                  </p>
                  <p className="font-mono text-xs text-brass">{item.ipa}</p>
                  <p className="mt-1 text-xs italic text-ink-muted">
                    &ldquo;{item.gloss}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-l-4 border-l-vermilion border border-ink/25 bg-ink p-5 text-bone">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-vermilion">
              {isTh
                ? `ข้อจำกัดอักษรโบราณ: <${data.archaicXCallout.grapheme}> (${data.archaicXCallout.ipa})`
                : `ARCHAIC PHONOTACTIC CALLOUT: <${data.archaicXCallout.grapheme}> (${data.archaicXCallout.ipa})`}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-bone/80">
              {data.archaicXCallout.rule}
            </p>
            <div className="mt-4 space-y-2">
              {data.archaicXCallout.examples.map((ex) => (
                <div
                  key={ex.form}
                  className="flex items-center justify-between gap-3 border border-bone/15 bg-bone/5 px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-editorial text-base font-bold text-bone">
                      {ex.form}
                    </p>
                    <p className="text-[11px] text-bone/65">{ex.gloss}</p>
                  </div>
                  <div className="text-bone">
                    <MekhiaScript text={ex.form} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
