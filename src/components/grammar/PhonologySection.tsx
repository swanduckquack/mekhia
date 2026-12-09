"use client";

import React, { useState } from "react";
import { AlertTriangle, AudioLines, Sparkles } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import type {
  ConsonantPhoneme,
  GrammarReferenceData,
  VowelPhoneme,
} from "@/types/grammar";

interface PhonologySectionProps {
  data: GrammarReferenceData["phonology"];
}

export function PhonologySection({ data }: PhonologySectionProps) {
  const [selectedVowel, setSelectedVowel] = useState<VowelPhoneme>(
    data.vowels[0]
  );
  const [selectedConsonant, setSelectedConsonant] = useState<ConsonantPhoneme>(
    data.consonants.find((c) => c.ipa === "χ") ?? data.consonants[0]
  );

  const monophthongs = data.vowels.filter((v) => v.type === "monophthong");
  const diphthongs = data.vowels.filter((v) => v.type === "diphthong");

  const heights: VowelPhoneme["height"][] = ["High", "Mid", "Low"];
  const backnesses: VowelPhoneme["backness"][] = ["Front", "Central", "Back"];

  return (
    <section id="phonology" className="scroll-mt-24 space-y-6">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
        <AudioLines className="h-3.5 w-3.5 text-gold" />
        <span>Section 02 &bull; Phonemic Inventory</span>
      </div>

      {/* Vowel Trapezoid / Grid & Diphthongs */}
      <div className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment sm:text-2xl">
              Vowel System &amp; Diphthongs
            </h2>
            <p className="mt-1 text-sm text-parchment-muted">
              Five core monophthongs paired with two phonemic diphthongs. Click
              any phoneme to inspect its articulation and Vreyan example.
            </p>
          </div>
          <span className="font-mono text-xs text-celestial-soft">
            5 Monophthongs &bull; 2 Diphthongs
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Vowel Grid */}
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-obsidian/70">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-mono uppercase tracking-[0.16em] text-parchment-muted">
                    <th className="px-4 py-2.5">Height</th>
                    {backnesses.map((b) => (
                      <th key={b} className="px-4 py-2.5 text-center">
                        {b}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {heights.map((height) => (
                    <tr key={height}>
                      <td className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-celestial">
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
                              <span className="text-white/15">—</span>
                            ) : (
                              <div className="flex justify-center gap-2">
                                {cellVowels.map((v) => {
                                  const isActive = selectedVowel.ipa === v.ipa;
                                  return (
                                    <button
                                      key={v.ipa}
                                      type="button"
                                      onClick={() => setSelectedVowel(v)}
                                      className={`rounded-lg border px-3 py-1.5 font-mono transition-all ${
                                        isActive
                                          ? "border-gold bg-gold/20 text-gold-soft shadow-[0_0_16px_rgba(212,175,55,0.22)]"
                                          : "border-white/12 bg-obsidian-panel text-parchment hover:border-gold/45 hover:text-gold-soft"
                                      }`}
                                    >
                                      <span className="text-sm font-semibold">
                                        {v.ipa}
                                      </span>
                                      <span className="ml-1.5 text-[10px] text-celestial-soft">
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

            {/* Phonemic Diphthongs */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-celestial/20 bg-obsidian/70 p-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-celestial">
                Phonemic Diphthongs:
              </span>
              {diphthongs.map((d) => {
                const isActive = selectedVowel.ipa === d.ipa;
                return (
                  <button
                    key={d.ipa}
                    type="button"
                    onClick={() => setSelectedVowel(d)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-all ${
                      isActive
                        ? "border-gold bg-gold/20 text-gold-soft"
                        : "border-white/12 bg-obsidian-panel text-parchment hover:border-gold/45"
                    }`}
                  >
                    <span className="text-sm font-semibold">{d.ipa}</span>
                    <span className="text-celestial-soft">
                      &lt;{d.romanization}&gt;
                    </span>
                    <span className="italic text-parchment-muted">
                      ({d.cue})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Vowel Inspector */}
          <div className="flex flex-col justify-between rounded-xl border border-gold/25 bg-gradient-to-b from-obsidian/95 to-obsidian/65 p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-soft">
                  Selected {selectedVowel.type}
                </span>
                <span className="rounded-full border border-celestial/30 bg-celestial/10 px-2.5 py-0.5 font-mono text-[10px] text-celestial-soft">
                  {selectedVowel.height} &bull; {selectedVowel.backness}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-4xl font-semibold text-gold-soft">
                  {selectedVowel.ipa}
                </span>
                <span className="font-mono text-sm text-parchment-muted">
                  romanized{" "}
                  <strong className="text-parchment">
                    &lt;{selectedVowel.romanization}&gt;
                  </strong>
                </span>
              </div>

              <p className="mt-3 text-sm text-parchment-muted">
                English phonetic cue:{" "}
                <span className="italic text-parchment">
                  &ldquo;{selectedVowel.cue}&rdquo;
                </span>{" "}
                ({selectedVowel.rounded ? "rounded" : "unrounded"}).
              </p>
            </div>

            <div className="mt-5 rounded-lg border border-white/10 bg-obsidian-panel/90 p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-parchment-muted">
                Attested Form
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold text-parchment">
                    {selectedVowel.exampleVreyan}
                  </p>
                  <p className="text-xs text-celestial-soft">
                    &ldquo;{selectedVowel.exampleGloss}&rdquo;
                  </p>
                </div>
                <div className="text-gold">
                  <MekhiaScript text={selectedVowel.exampleVreyan} size="sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consonant Matrix (Place x Manner) */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-panel/85 p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-[0.1em] text-parchment">
              Consonant Matrix (Place &times; Manner)
            </h3>
            <p className="mt-1 text-sm text-parchment-muted">
              Voiceless segments appear to the left of voiced counterparts where
              paired. Click any consonant to inspect romanization and notes.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-gold/25 bg-obsidian/80 px-3 py-1.5 font-mono text-xs">
            <span className="text-gold-soft">/{selectedConsonant.ipa}/</span>
            <span className="text-white/25">&bull;</span>
            <span className="text-celestial-soft">
              &lt;{selectedConsonant.romanization}&gt;
            </span>
            <span className="text-white/25">&bull;</span>
            <span className="text-parchment-muted">
              {selectedConsonant.voiced ? "Voiced" : "Voiceless"}{" "}
              {selectedConsonant.place} {selectedConsonant.manner}
            </span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-obsidian/70">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.14em] text-parchment-muted">
                <th className="px-4 py-3">Manner</th>
                {data.places.map((place) => (
                  <th key={place} className="px-3 py-3 text-center">
                    {place}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {data.manners.map((manner) => (
                <tr key={manner}>
                  <td className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-celestial">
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
                          <span className="text-white/15">—</span>
                        ) : (
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {items.map((c) => {
                              const isSelected =
                                selectedConsonant.ipa === c.ipa;
                              return (
                                <button
                                  key={c.ipa}
                                  type="button"
                                  onClick={() => setSelectedConsonant(c)}
                                  className={`inline-flex items-baseline gap-1 rounded-md border px-2 py-1 font-mono transition-colors ${
                                    isSelected
                                      ? "border-gold bg-gold/20 text-gold-soft"
                                      : "border-white/10 bg-obsidian-panel text-parchment hover:border-gold/45 hover:text-gold-soft"
                                  }`}
                                >
                                  <span className="text-sm font-semibold">
                                    {c.ipa}
                                  </span>
                                  {c.romanization !== c.ipa && (
                                    <span className="text-[10px] text-celestial-soft">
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
          <p className="mt-3 text-xs text-parchment-muted">
            <strong className="font-mono text-gold-soft">
              /{selectedConsonant.ipa}/ &lt;{selectedConsonant.romanization}&gt;:
            </strong>{" "}
            {selectedConsonant.note}
          </p>
        )}

        {/* Rhotic Minimal Pair & Archaic X Callout */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Trill vs Tap Minimal Pair */}
          <div className="rounded-xl border border-celestial/30 bg-gradient-to-br from-celestial/10 to-obsidian/90 p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-celestial-soft">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span>Phonemic Rhotic Contrast (Tap vs. Trill)</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
              {data.rhoticContrast.contrast}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[data.rhoticContrast.left, data.rhoticContrast.right].map(
                (item) => (
                  <div
                    key={item.form}
                    className="rounded-lg border border-white/10 bg-obsidian/85 p-3 text-center"
                  >
                    <div className="flex justify-center text-gold">
                      <MekhiaScript text={item.form} size="sm" />
                    </div>
                    <p className="font-display mt-2 text-lg font-bold text-parchment">
                      {item.form}
                    </p>
                    <p className="font-mono text-xs text-celestial-soft">
                      {item.ipa}
                    </p>
                    <p className="mt-1 text-xs italic text-parchment-muted">
                      &ldquo;{item.gloss}&rdquo;
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Archaic Phonotactic Callout */}
          <div className="rounded-xl border border-gold/30 bg-gradient-to-br from-gold/10 to-obsidian/90 p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-gold-soft">
              <AlertTriangle className="h-3.5 w-3.5 text-gold" />
              <span>
                Archaic Phonotactic Restriction: &lt;{data.archaicXCallout.grapheme}
                &gt; ({data.archaicXCallout.ipa})
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
              {data.archaicXCallout.rule}
            </p>
            <div className="mt-4 space-y-2">
              {data.archaicXCallout.examples.map((ex) => (
                <div
                  key={ex.form}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-obsidian/80 px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-display text-sm font-semibold text-parchment">
                      {ex.form}
                    </p>
                    <p className="text-[11px] text-parchment-muted">
                      {ex.gloss}
                    </p>
                  </div>
                  <div className="text-gold/85">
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
