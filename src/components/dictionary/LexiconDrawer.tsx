"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Link2, X } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { AudioPronunciationButton } from "@/components/dictionary/AudioPronunciationButton";
import {
  BrassCornerBrackets,
  WaxSealMark,
} from "@/components/common/VintageCraft";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { formatPos, formatRegister, getUiCopy } from "@/lib/i18n/ui";
import lexiconThData from "@/data/lexicon-th.json";
import type { LexiconDefinition, LexiconEntry } from "@/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
  literal?: string;
  etymology: string;
  exampleEn: string;
}

const lexiconTh = lexiconThData as Record<string, ThaiLexiconOverride>;

interface LexiconDrawerProps {
  entry: LexiconEntry | null;
  entryMap: Map<string, LexiconEntry>;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

const ORIGIN_LABELS: Record<
  string,
  { en: string; th: string; tipEn?: string; tipTh?: string }
> = {
  "old merr": {
    en: "Old Merr",
    th: "เมอร์โบราณ",
    tipEn: "Preserves archaic Old Merr phonology (x, rr, or kh)",
    tipTh: "คงหน่วยเสียงโบราณจากภาษาเมอร์ (x, rr หรือ kh)",
  },
  archaic: {
    en: "Archaic Phonology",
    th: "หน่วยเสียงโบราณ",
    tipEn: "Preserves archaic Old Merr / Kudul phonology",
    tipTh: "คงหน่วยเสียงโบราณจากภาษาเมอร์หรือคูดุล",
  },
  merr: {
    en: "Merr · Archaic",
    th: "เสียงเมอร์",
  },
  kudul: {
    en: "Kudul · Archaic",
    th: "เสียงคูดุลโบราณ",
    tipEn: "Preserves ancient Kudul phonology",
    tipTh: "คงหน่วยเสียงโบราณจากภาษาคูดุล",
  },
  "proto-kudul": {
    en: "Kudul · Archaic",
    th: "เสียงคูดุลโบราณ",
  },
  "kudul / old merr": {
    en: "Kudul · Old Merr",
    th: "คูดุล · เมอร์โบราณ",
  },
  deshan: {
    en: "Deshan Loan",
    th: "คำยืมเดชาน",
  },
  chestein: {
    en: "Chestein Loan",
    th: "คำยืมเชสไตน์",
  },
  afrana: {
    en: "Afrana Loan",
    th: "คำยืมอาฟรานา",
  },
};

function getOriginDisplay(origin: string, locale: "en" | "th") {
  const key = origin.trim().toLowerCase();
  const mapped = ORIGIN_LABELS[key];
  if (mapped) {
    return {
      label: locale === "th" ? mapped.th : mapped.en,
      tooltip: locale === "th" ? mapped.tipTh : mapped.tipEn,
    };
  }
  return { label: origin, tooltip: undefined };
}

export function LexiconDrawer({
  entry,
  entryMap,
  onClose,
  onSelectSlug,
}: LexiconDrawerProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!entry) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [entry, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [entry?.slug]);

  const handleCopyShareLink = async () => {
    if (!entry || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("word", entry.slug);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const thOverride = entry ? lexiconTh[entry.slug] : undefined;
  const definitionsEn = entry?.definitions ?? [];
  const definitionsTh = entry?.definitions_th ?? thOverride?.definitions ?? [];
  const activeDefinitions =
    locale === "th" && definitionsTh.length > 0 ? definitionsTh : definitionsEn;

  const activeLiteral = entry
    ? locale === "th"
      ? entry.literal_th ?? thOverride?.literal ?? entry.literal ?? null
      : entry.literal ?? null
    : null;

  const activeEtymology = entry
    ? locale === "th"
      ? entry.etymology_th ?? thOverride?.etymology ?? entry.etymology ?? null
      : entry.etymology ?? null
    : null;

  const activeExampleTranslation = entry
    ? locale === "th"
      ? entry.example_th ?? thOverride?.exampleEn ?? entry.example?.en ?? null
      : entry.example?.en ?? null
    : null;

  return (
    <AnimatePresence>
      {entry && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-ink/50"
            aria-hidden="true"
          />

          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-headword"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed inset-y-0 right-0 z-50 flex h-[100dvh] w-full max-w-xl flex-col border-l-2 border-ink bg-bone text-ink shadow-[-10px_0_28px_rgba(38,27,20,0.18)]"
          >
            {/* Subtle bound folio left-edge shadow */}
            <div
              aria-hidden="true"
              className="folio-left-binding pointer-events-none absolute inset-y-0 left-0 z-10 w-5"
            />
            {/* Top Utility Strip */}
            <div className="flex items-center justify-between gap-2 border-b border-ink/20 bg-paper px-4 py-3 sm:px-6 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="shrink-0 bg-vermilion px-1.5 py-0.5 text-bone">
                  {copy.dictionary.drawerEntry}
                </span>
                <span className="truncate text-ink-muted">/{entry.slug}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 border border-ink/25 bg-bone px-3 py-1.5 sm:px-2.5 sm:py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-vermilion" />
                      <span>{copy.dictionary.copied}</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>{copy.dictionary.share}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 items-center justify-center border border-ink/25 bg-bone p-2 sm:p-1.5 text-ink transition-colors hover:bg-ink hover:text-bone"
                  aria-label="Close entry dossier"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Dossier Body (smooth folio flip when following See Also links) */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-8 sm:py-7"
              style={{ perspective: "1200px" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={entry.slug}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: 14, rotateY: -3 }
                  }
                  animate={{ opacity: 1, x: 0, rotateY: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -12, rotateY: 3 }
                  }
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="space-y-8"
                >
                  {/* 1. Headword Plate */}
                  <div className="relative border border-ink/25 bg-paper/55 p-6">
                    <BrassCornerBrackets size="sm" />
                    <WaxSealMark
                      size="sm"
                      className="absolute right-4 top-4 opacity-85"
                    />
                    <div className="pr-9 text-ink">
                      <MekhiaScript text={entry.headword} ipa={entry.ipa} size="lg" />
                    </div>

                  <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                    <h2
                      id="drawer-headword"
                      className="font-editorial text-4xl font-bold tracking-tight text-ink"
                    >
                      {locale === "th" && entry.headword_th
                        ? entry.headword_th
                        : entry.headword}
                    </h2>
                    <span className="border border-vermilion bg-vermilion px-2.5 py-0.5 font-mono text-[11px] font-semibold text-bone">
                      {formatPos(entry.pos, locale)}
                    </span>
                    {entry.origin && (() => {
                      const originInfo = getOriginDisplay(entry.origin, locale);
                      return (
                        <span
                          title={originInfo.tooltip}
                          className="border border-brass/50 bg-bone px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-brass"
                        >
                          <span className="mr-1 opacity-70">{copy.dictionary.originLabel}:</span>
                          {originInfo.label}
                        </span>
                      );
                    })()}
                  </div>

                    {/* 2. IPA + Audio Stub */}
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/15 pt-4">
                      <span className="font-ipa text-base font-medium tracking-wide text-ink">
                        {entry.ipa}
                      </span>
                      <AudioPronunciationButton
                        audioUrl={entry.audio_url}
                        headword={entry.headword}
                        ipa={entry.ipa}
                        ttsText={entry.tts_text}
                      />
                    </div>

                    {activeLiteral && (
                      <div className="mt-3 flex items-baseline gap-2 border-t border-ink/12 pt-3 text-sm">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
                          {copy.dictionary.literalPrefix}
                        </span>
                        <span className="italic text-brass">
                          &ldquo;{activeLiteral}&rdquo;
                        </span>
                      </div>
                    )}
                  </div>

                {/* 3. Definitions (Selected Language) */}
                <section aria-labelledby="section-definitions">
                  <h3
                    id="section-definitions"
                    className="border-b border-ink/15 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion"
                  >
                    01 / {copy.dictionary.definitions}
                  </h3>
                  <ol className="mt-4 space-y-3">
                    {activeDefinitions.map((def) => (
                      <li
                        key={def.num}
                        className="flex items-start gap-3 border-b border-ink/10 pb-3 last:border-b-0"
                      >
                        <span className="font-mono text-xs font-bold text-vermilion">
                          0{def.num}
                        </span>
                        <div className="flex-1 space-y-1">
                          {def.register && (
                            <span className="inline-block border border-ink/25 bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                              <span className="mr-1 opacity-70">{copy.dictionary.registerLabel}:</span>
                              {formatRegister(def.register, locale)}
                            </span>
                          )}
                          <p className="text-sm leading-relaxed text-ink sm:text-[15px]">
                            {def.text}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* 4a. Etymology (Selected Language) */}
                {activeEtymology && (
                  <section aria-labelledby="section-etymology">
                    <h3
                      id="section-etymology"
                      className="border-b border-ink/15 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion"
                    >
                      02 / {copy.dictionary.etymology}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {activeEtymology}
                    </p>
                  </section>
                )}

                {/* 4b. Usage Example (Selected Language) */}
                {entry.example && (
                  <section aria-labelledby="section-example">
                    <h3
                      id="section-example"
                      className="border-b border-ink/15 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion"
                    >
                      03 / {copy.dictionary.example}
                    </h3>
                    <div className="mt-3 border-l-2 border-vermilion bg-paper/70 p-4 space-y-2.5">
                      <div className="text-ink">
                        <MekhiaScript text={entry.example.vreyan} size="sm" />
                      </div>
                      <p className="font-editorial text-lg font-semibold text-ink">
                        {entry.example.vreyan}
                      </p>
                      <p className="font-mono text-[11px] tracking-wide text-brass">
                        {entry.example.gloss}
                      </p>
                      {activeExampleTranslation && (
                        <p className="border-t border-ink/12 pt-2 text-sm italic text-ink-soft">
                          &ldquo;{activeExampleTranslation}&rdquo;
                        </p>
                      )}
                    </div>
                  </section>
                )}

                {/* 5. See Also & Auto-Linked Compounds/Roots */}
                {((entry.see_also && entry.see_also.length > 0) ||
                  (entry.auto_related && entry.auto_related.length > 0)) && (
                  <section aria-labelledby="section-see-also" className="space-y-4">
                    {entry.see_also && entry.see_also.length > 0 && (
                      <div>
                        <h3
                          id="section-see-also"
                          className="border-b border-ink/15 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vermilion"
                        >
                          04 / {copy.dictionary.seeAlso}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {entry.see_also.map((targetSlug) => {
                            const linked = entryMap.get(targetSlug);
                            return (
                              <button
                                key={targetSlug}
                                type="button"
                                disabled={!linked}
                                onClick={() => linked && onSelectSlug(targetSlug)}
                                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors ${
                                  linked
                                    ? "border-ink/30 bg-bone text-ink hover:bg-forest hover:text-bone"
                                    : "cursor-default border-ink/10 text-ink-muted"
                                }`}
                              >
                                <span className="font-medium">
                                  {linked
                                    ? locale === "th" && linked.headword_th
                                      ? linked.headword_th
                                      : linked.headword
                                    : targetSlug}
                                </span>
                                {linked && (
                                  <span className="font-mono text-[10px] opacity-65">
                                    {formatPos(linked.pos, locale)}
                                  </span>
                                )}
                                {linked && (
                                  <ArrowUpRight className="h-3 w-3 text-vermilion" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {entry.auto_related && entry.auto_related.length > 0 && (
                      <div>
                        <h4 className="border-b border-ink/12 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                          {locale === "th"
                            ? "คำประสมและรากศัพท์ที่เชื่อมโยง"
                            : "Related Roots & Compounds"}
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {entry.auto_related.map((targetSlug) => {
                            const linked = entryMap.get(targetSlug);
                            if (!linked) return null;
                            return (
                              <button
                                key={targetSlug}
                                type="button"
                                onClick={() => onSelectSlug(targetSlug)}
                                className="inline-flex items-center gap-1.5 border border-ink/20 bg-paper/60 px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-forest hover:bg-forest hover:text-bone"
                              >
                                <span className="font-medium">
                                  {locale === "th" && linked.headword_th
                                    ? linked.headword_th
                                    : linked.headword}
                                </span>
                                <span className="font-mono text-[10px] opacity-65">
                                  {formatPos(linked.pos, locale)}
                                </span>
                                <ArrowUpRight className="h-3 w-3 text-vermilion" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </section>
                )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
