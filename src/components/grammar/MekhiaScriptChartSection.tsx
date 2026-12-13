"use client";

import React, { useState } from "react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import {
  EMPTY_VOWEL_PATH,
  EMPTY_VOWEL_WIDTH,
  MEKHIA_CONSONANTS,
  MEKHIA_EM_HEIGHT,
  MEKHIA_MARKS,
  MEKHIA_NUMERALS,
  MEKHIA_VOWELS,
} from "@/lib/mekhia/glyphs";
import type { Locale } from "@/lib/i18n/LocaleContext";

interface MekhiaScriptChartProps {
  locale: Locale;
}

const PRESETS = [
  { label: "Mekhia", text: "Me Khi Ya", ipa: "[mɛ.χi.jɑ]" },
  { label: "A Zu Bikh", text: "A Zu Bikh", ipa: "[ɑ.zu.bi:χ]" },
  { label: "I Rra Is Kha I El", text: "I Rra Is Kha I El", ipa: "[i.ɾɑ:.is.χɑ.i.ɛ:l]" },
  { label: "Law Serr", text: "Law Serr", ipa: "[lɔ.sɛ:r]" },
  { label: "Tay Vas Trra", text: "Tay Vas Trra", ipa: "[teɪ.vɑs.trɑ]" },
];

type ChartTab = "consonants" | "vowels" | "numerals";

export function MekhiaScriptChart({ locale }: MekhiaScriptChartProps) {
  const isTh = locale === "th";
  const [sandboxText, setSandboxText] = useState("Me Khi Ya");
  const [sandboxIpa, setSandboxIpa] = useState("[mɛ.χi.jɑ]");
  const [activeTab, setActiveTab] = useState<ChartTab>("consonants");

  const shortVowels = MEKHIA_VOWELS.filter((v) => v.length === "short");
  const longVowels = MEKHIA_VOWELS.filter((v) => v.length === "long");

  return (
    <div className="space-y-6">
      {/* Live Vreyan -> Mekhia Transliterator Sandbox */}
      <div className="border border-ink bg-ink p-6 text-bone">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-bone/15 pb-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion">
              {isTh ? "เครื่องมือทดลองเขียนอักษรเมเคีย" : "LIVE MEKHIA TRANSLITERATOR SANDBOX"}
            </p>
            <h3 className="font-editorial mt-1 text-2xl font-bold text-bone">
              {isTh
                ? "พิมพ์คำภาษาเวยันหรือ IPA เพื่อแสดงผลด้วยอักษรเมเคียจริง"
                : "Type Vreyan or IPA to preview in authentic calligraphic Mekhia"}
            </h3>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bone/55">
            VECTOR-TRACED FROM MEKHIA_SCRIPT_FINAL
          </span>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/60">
            {isTh ? "ตัวอย่าง:" : "Presets:"}
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setSandboxText(p.text);
                setSandboxIpa(p.ipa);
              }}
              className="border border-bone/25 bg-bone/5 px-2.5 py-1 font-mono text-[11px] text-bone transition-colors hover:border-vermilion hover:bg-vermilion"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-bone/65">
              {isTh ? "คำภาษาเวยัน (อักษรโรมัน)" : "Vreyan Romanization"}
            </label>
            <input
              type="text"
              value={sandboxText}
              onChange={(e) => {
                setSandboxText(e.target.value);
                setSandboxIpa("");
              }}
              placeholder="e.g. A Zu Bikh, I Rra, Law Serr..."
              className="mt-1.5 w-full border border-bone/25 bg-bone px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-vermilion"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-bone/65">
              {isTh
                ? "IPA (ไม่บังคับ — ใส่ : เพื่อแสดงสระยาว im)"
                : "Optional IPA (use ':' for exact long 'im' vowels)"}
            </label>
            <input
              type="text"
              value={sandboxIpa}
              onChange={(e) => setSandboxIpa(e.target.value)}
              placeholder="e.g. [ɑ.zu.bi:χ] (leave blank for romanized mode)"
              className="mt-1.5 w-full border border-bone/25 bg-bone px-3.5 py-2.5 font-mono text-sm text-ink focus:outline-none focus:ring-2 focus:ring-vermilion"
            />
          </div>
        </div>

        {/* Live Rendered Output Plate */}
        <div className="mt-5 flex min-h-[130px] flex-col items-center justify-center border border-bone/20 bg-bone p-6 text-ink">
          {sandboxText.trim() || sandboxIpa.trim() ? (
            <>
              <MekhiaScript
                text={sandboxText || "Vreyan"}
                ipa={sandboxIpa.trim() || undefined}
                size="hero"
              />
              <p className="mt-3 font-mono text-xs text-ink-muted">
                {sandboxText}{" "}
                {sandboxIpa.trim() && (
                  <span className="text-vermilion">{sandboxIpa}</span>
                )}
              </p>
            </>
          ) : (
            <p className="font-mono text-xs text-ink-muted">
              {isTh ? "พิมพ์คำด้านบนเพื่อแสดงอักษรเมเคีย" : "Type above to render Mekhia script"}
            </p>
          )}
        </div>
      </div>

      {/* Complete Mekhia Glyph Chart */}
      <div className="border border-ink/20 bg-bone p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vermilion">
              {isTh ? "ผังอักษรเมเคียฉบับสมบูรณ์ (56 ตัวอักษร)" : "COMPLETE MEKHIA GLYPH TABLE (56 GLYPHS)"}
            </p>
            <h3 className="font-editorial mt-1 text-2xl font-bold text-ink">
              {isTh
                ? "พยัญชนะ ๒๔ ตัว • สระสั้น-ยาว ๑๔ รูป • ตัวเลขและวรรคตอน"
                : "24 Consonants • 14 Short & Long Vowels • Numerals & Hol Bas"}
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist">
            {(
              [
                { id: "consonants", label: isTh ? "พยัญชนะ (24)" : "Consonants (24)" },
                { id: "vowels", label: isTh ? "สระสั้น/ยาว (14)" : "Vowels (14)" },
                { id: "numerals", label: isTh ? "ตัวเลข & วรรคตอน" : "Numerals & Marks" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  activeTab === tab.id
                    ? "border-ink bg-ink text-bone"
                    : "border-ink/20 bg-paper/50 text-ink-soft hover:border-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: 24 Consonants */}
        {activeTab === "consonants" && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
            {MEKHIA_CONSONANTS.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => {
                  setSandboxText(c.name);
                  setSandboxIpa("");
                }}
                className="group flex flex-col items-center border border-ink/15 bg-paper/45 p-3 text-center transition-colors hover:border-ink hover:bg-bone"
                title={`Click to test "${c.name}" in sandbox`}
              >
                <svg
                  viewBox={`0 0 ${Math.max(90, c.width + 12)} ${MEKHIA_EM_HEIGHT}`}
                  className="h-14 w-14 text-ink group-hover:text-vermilion transition-colors"
                  fill="none"
                >
                  <g transform={`translate(${(Math.max(90, c.width + 12) - c.width) / 2}, 0)`}>
                    <path d={c.path} fill="currentColor" fillRule="evenodd" />
                  </g>
                </svg>
                <span className="mt-1 font-editorial text-sm font-bold text-ink">
                  {c.name}
                </span>
                <span className="font-mono text-[11px] text-brass">
                  {c.ipa} &lt;{c.roman}&gt;
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Tab 2: 14 Short & Long Vowels */}
        {activeTab === "vowels" && (
          <div className="mt-5 space-y-6">
            {[
              {
                title: isTh ? "สระเสียงสั้น (Lawh)" : "Short Vowels (Lawh)",
                items: shortVowels,
              },
              {
                title: isTh ? "สระเสียงยาว (Im)" : "Long Vowels (Im)",
                items: longVowels,
              },
            ].map((group) => (
              <div key={group.title}>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brass">
                  {group.title}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
                  {group.items.map((v) => {
                    const totalW = EMPTY_VOWEL_WIDTH + v.extraWidth + 24;
                    const startX = 12;
                    const vowelX =
                      v.position === "right"
                        ? startX + EMPTY_VOWEL_WIDTH - 4
                        : startX + EMPTY_VOWEL_WIDTH / 2;
                    return (
                      <div
                        key={v.key}
                        className="flex flex-col items-center border border-ink/15 bg-paper/45 p-3 text-center"
                      >
                        <svg
                          viewBox={`0 0 ${totalW} ${MEKHIA_EM_HEIGHT}`}
                          className="h-14 w-14 text-ink"
                          fill="none"
                        >
                          <path
                            d={EMPTY_VOWEL_PATH}
                            transform={`translate(${startX}, 0)`}
                            fill="currentColor"
                            fillOpacity="0.3"
                            fillRule="evenodd"
                          />
                          <path
                            d={v.path}
                            transform={`translate(${vowelX}, 0)`}
                            fill="#B83227"
                            fillRule="evenodd"
                          />
                        </svg>
                        <span className="mt-1 font-editorial text-xs font-bold text-ink">
                          {v.name}
                        </span>
                        <span className="font-mono text-[11px] text-vermilion">
                          {v.ipa}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Numerals & Marks */}
        {activeTab === "numerals" && (
          <div className="mt-5 space-y-6">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brass">
                {isTh ? "ตัวเลขเมเคีย (0–9)" : "Mekhia Numerals (0–9)"}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {MEKHIA_NUMERALS.map((n) => (
                  <div
                    key={n.key}
                    className="flex flex-col items-center border border-ink/15 bg-paper/45 p-3 text-center"
                  >
                    <svg
                      viewBox={`0 0 ${Math.max(85, n.width + 12)} ${MEKHIA_EM_HEIGHT}`}
                      className="h-14 w-12 text-ink"
                      fill="none"
                    >
                      <g transform={`translate(${(Math.max(85, n.width + 12) - n.width) / 2}, 0)`}>
                        <path d={n.path} fill="currentColor" fillRule="evenodd" />
                      </g>
                    </svg>
                    <span className="font-mono text-xs font-bold text-vermilion">
                      {n.meaning} — {n.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brass">
                {isTh ? "เครื่องหมายวรรคตอน (Hol Bas) และสัญลักษณ์พิเศษ" : "Hol Bas & Specialized Marks"}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
                {MEKHIA_MARKS.map((m) => (
                  <div
                    key={m.key}
                    className="flex flex-col items-center border border-ink/15 bg-paper/45 p-3 text-center"
                  >
                    <svg
                      viewBox={`0 0 ${Math.max(90, m.width + 12)} ${MEKHIA_EM_HEIGHT}`}
                      className="h-14 w-12 text-ink"
                      fill="none"
                    >
                      <g transform={`translate(${(Math.max(90, m.width + 12) - m.width) / 2}, 0)`}>
                        <path d={m.path} fill="currentColor" fillRule="evenodd" />
                      </g>
                    </svg>
                    <span className="font-editorial text-xs font-bold text-ink">
                      {m.name}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {m.meaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
