"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpenText,
  Check,
  GitBranch,
  Link2,
  Quote,
  X,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { AudioPronunciationButton } from "@/components/dictionary/AudioPronunciationButton";
import type { LexiconEntry } from "@/types/database";

interface LexiconDrawerProps {
  entry: LexiconEntry | null;
  entryMap: Map<string, LexiconEntry>;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

const REGISTER_STYLES: Record<string, string> = {
  Royal: "border-gold/50 bg-gold/15 text-gold-soft",
  Liturgical: "border-celestial/50 bg-celestial/15 text-celestial-soft",
  Formal: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
  Casual: "border-amber-400/35 bg-amber-400/10 text-amber-200",
  Common: "border-white/15 bg-white/5 text-parchment-muted",
  Archaic: "border-purple-400/35 bg-purple-400/10 text-purple-200",
};

export function LexiconDrawer({
  entry,
  entryMap,
  onClose,
  onSelectSlug,
}: LexiconDrawerProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!entry) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
      // Clipboard API unavailable
    }
  };

  return (
    <AnimatePresence>
      {entry && (
        <>
          {/* Backdrop */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Right-hand Slide-Over Panel */}
          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-headword"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-gold/25 bg-obsidian-panel shadow-[-20px_0_60px_rgba(0,0,0,0.75)]"
          >
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-celestial">
                <BookOpenText className="h-3.5 w-3.5 text-gold" />
                <span>Lexicon Entry</span>
                <span className="text-white/25">/</span>
                <span className="text-parchment-muted">{entry.slug}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-obsidian px-2.5 py-1.5 text-xs text-parchment-muted transition-colors hover:border-gold/40 hover:text-gold-soft"
                  title="Copy direct link to this word"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-white/10 bg-obsidian p-1.5 text-parchment-muted transition-colors hover:border-gold/40 hover:text-parchment"
                  aria-label="Close dictionary entry drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              <motion.div
                key={entry.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="space-y-7"
              >
                {/* 1. Mekhia Script Display + Romanized Headword + POS Pill */}
                <div className="rounded-xl border border-gold/20 bg-gradient-to-b from-obsidian/95 to-obsidian/60 p-6">
                  <div className="text-gold drop-shadow-[0_0_14px_rgba(212,175,55,0.28)]">
                    <MekhiaScript text={entry.headword} size="lg" />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <h2
                      id="drawer-headword"
                      className="font-display text-3xl font-bold tracking-[0.06em] text-parchment"
                    >
                      {entry.headword}
                    </h2>
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 font-mono text-xs font-medium text-gold-soft">
                      {entry.pos}
                    </span>
                  </div>

                  {/* 2. IPA + Disabled AudioPronunciationButton Stub */}
                  <div className="mt-4 flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
                    <span className="font-mono text-base text-celestial-soft">
                      {entry.ipa}
                    </span>
                    <AudioPronunciationButton
                      audioUrl={entry.audio_url}
                      headword={entry.headword}
                    />
                  </div>
                </div>

                {/* 3. Numbered Definitions List */}
                <section aria-labelledby="section-definitions">
                  <h3
                    id="section-definitions"
                    className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-soft"
                  >
                    Definitions
                  </h3>
                  <ol className="mt-3 space-y-3">
                    {entry.definitions.map((def) => {
                      const registerClass =
                        (def.register && REGISTER_STYLES[def.register]) ||
                        REGISTER_STYLES.Common;
                      return (
                        <li
                          key={def.num}
                          className="flex items-start gap-3 rounded-lg border border-white/8 bg-obsidian/55 p-4"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-mono text-xs font-semibold text-gold-soft">
                            {def.num}
                          </span>
                          <div className="flex-1 space-y-1.5">
                            {def.register && (
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${registerClass}`}
                              >
                                {def.register}
                              </span>
                            )}
                            <p className="text-sm leading-relaxed text-parchment sm:text-[15px]">
                              {def.text}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                {/* 4a. Etymology / Morphological Breakdown */}
                {entry.etymology && (
                  <section aria-labelledby="section-etymology">
                    <h3
                      id="section-etymology"
                      className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-gold-soft"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>Etymology &amp; Morphology</span>
                    </h3>
                    <div className="mt-3 rounded-lg border border-white/10 bg-obsidian/60 p-4 text-sm leading-relaxed text-parchment-muted">
                      {entry.etymology}
                    </div>
                  </section>
                )}

                {/* 4b. Usage Example Block */}
                {entry.example && (
                  <section aria-labelledby="section-example">
                    <h3
                      id="section-example"
                      className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-gold-soft"
                    >
                      <Quote className="h-3.5 w-3.5" />
                      <span>Usage Example</span>
                    </h3>
                    <div className="mt-3 rounded-xl border border-celestial/25 bg-gradient-to-br from-obsidian to-obsidian-card p-5 space-y-3">
                      <div className="text-gold/85">
                        <MekhiaScript text={entry.example.vreyan} size="sm" />
                      </div>
                      <p className="font-display text-base font-medium tracking-wide text-parchment">
                        {entry.example.vreyan}
                      </p>
                      <p className="font-mono text-xs tracking-wide text-celestial-soft">
                        {entry.example.gloss}
                      </p>
                      <p className="border-t border-white/10 pt-2.5 text-sm italic text-parchment-muted">
                        &ldquo;{entry.example.en}&rdquo;
                      </p>
                    </div>
                  </section>
                )}

                {/* 5. See Also Cross-Reference Chips */}
                {entry.see_also && entry.see_also.length > 0 && (
                  <section aria-labelledby="section-see-also">
                    <h3
                      id="section-see-also"
                      className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-soft"
                    >
                      See Also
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
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                              linked
                                ? "border-gold/30 bg-gold/10 text-gold-soft hover:border-gold hover:bg-gold/20 hover:text-parchment"
                                : "cursor-default border-white/10 bg-white/5 text-parchment-muted/60"
                            }`}
                          >
                            <span className="font-medium">
                              {linked ? linked.headword : targetSlug}
                            </span>
                            {linked && (
                              <span className="font-mono text-[10px] text-celestial-soft">
                                {linked.pos}
                              </span>
                            )}
                            {linked && <ArrowUpRight className="h-3 w-3 opacity-75" />}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}
              </motion.div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
