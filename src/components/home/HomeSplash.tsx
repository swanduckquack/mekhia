"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

const TICKER_ITEMS = [
  { word: "A ZU", ipa: "[ɑ.zu:]", en: "HEART", th: "หัวใจ" },
  { word: "I RRA", ipa: "[i:.rɑ]", en: "LIGHT", th: "แสงสว่าง" },
  { word: "LAW SERR", ipa: "[lɔ.sɛ:r]", en: "LAUSIER", th: "ทวีปโลซีเอร์" },
  { word: "TAY VAS TRRA", ipa: "[teɪ.vɑs.trɑ]", en: "ORDER OF VERITEA", th: "ภาคีเวริเทีย" },
  { word: "KHRRA MI", ipa: "[χrɑ:.mi]", en: "YOUR GRACE", th: "ท่านดยุก" },
  { word: "A ZU BIKH", ipa: "[ɑ.zu.bi:χ]", en: "THANK YOU", th: "ขอบคุณ (ทางการ)" },
  { word: "RRE", ipa: "[rɛ]", en: "1SG ROYAL", th: "ข้าพเจ้า (ราชาศัพท์)" },
];

export function HomeSplash() {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);

  const scrollToPortals = () => {
    const el = document.getElementById("lausier-portals");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-bone text-ink">
      {/* Asymmetric Editorial Magazine Cover / TBHX Poster Hero */}
      <section className="mx-auto max-w-[1440px] border-b border-ink/20">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Oversized Typographic Cover */}
          <div className="flex flex-col justify-between border-b border-ink/20 p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-14">
            {/* Top Issue Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 pb-4">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-vermilion">
                {copy.home.issueTag}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                CAT. NO. 001 — MEKHIA
              </span>
            </div>

            {/* Centerpiece Title Block */}
            <div className="my-10 sm:my-14">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mb-4 inline-flex items-center gap-3 border border-ink/20 bg-paper px-4 py-2 text-ink"
              >
                <span className="h-2 w-2 bg-vermilion" aria-hidden="true" />
                <MekhiaScript text="Vi Rre Ya" ipa="[vi.rɛ:.jɑ]" size="md" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="font-editorial text-[4.25rem] font-bold leading-[0.88] tracking-[-0.02em] text-ink sm:text-[6.25rem] xl:text-[7.5rem]"
              >
                VREYAN
                <span className="block font-normal italic text-vermilion text-3xl sm:text-5xl xl:text-6xl mt-2 tracking-normal">
                  &amp; Lausier
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-brass"
              >
                {copy.home.subtitle}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24 }}
                className="mt-5 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base"
              >
                {copy.home.loreHook}
              </motion.p>

              {/* Sharp Architectural CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.32 }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/dictionary"
                  className="group inline-flex items-center gap-3 bg-forest px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-bone transition-colors hover:bg-vermilion"
                >
                  <span>{copy.home.ctaLexicon}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <button
                  type="button"
                  onClick={scrollToPortals}
                  className="group inline-flex items-center gap-3 border border-ink bg-bone px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-paper"
                >
                  <span>{copy.home.ctaPortals}</span>
                  <ArrowDownRight className="h-4 w-4 text-vermilion transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>
              </motion.div>
            </div>

            {/* Bottom Metadata Ledger */}
            <div className="grid grid-cols-1 gap-4 border-t border-ink/15 pt-5 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {copy.home.metaLineage}
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {copy.home.metaLineageVal}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {copy.home.metaScript}
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {copy.home.metaScriptVal}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {copy.home.metaRealm}
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {copy.home.metaRealmVal}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Key Visual Art Plate (Ready for Custom Illustration) */}
          <div className="flex flex-col justify-between bg-paper/70 p-6 sm:p-10 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span>{copy.home.plateLabel}</span>
              <span>34&deg;S / LAUSIER</span>
            </div>

            {/* Framed Key Visual Canvas */}
            <div className="relative my-6 flex min-h-[380px] flex-1 flex-col items-center justify-between overflow-hidden border border-ink/30 bg-forest-deep p-8 text-bone sm:min-h-[460px]">
              {/* Corner Registration Crop Marks */}
              <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-bone/45" />
              <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-bone/45" />
              <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-bone/45" />
              <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-bone/45" />

              <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-bone/55">
                <span>FIG. 01</span>
                <span className="bg-vermilion px-2 py-0.5 text-bone">
                  MERES
                </span>
              </div>

              {/* Architectural Geometric Seal (flat ink-print style, zero glow) */}
              <div className="my-6 flex flex-col items-center text-center">
                <svg
                  viewBox="0 0 220 220"
                  className="h-44 w-44 text-bone sm:h-52 sm:w-52"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="96"
                    stroke="currentColor"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="72"
                    stroke="currentColor"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                  <line
                    x1="14"
                    y1="110"
                    x2="206"
                    y2="110"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <line
                    x1="110"
                    y1="14"
                    x2="110"
                    y2="206"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <polygon
                    points="110,24 128,92 196,110 128,128 110,196 92,128 24,110 92,92"
                    stroke="#F4F1EA"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="94"
                    y="94"
                    width="32"
                    height="32"
                    transform="rotate(45 110 110)"
                    fill="#B83227"
                  />
                  <circle cx="110" cy="110" r="4" fill="#F4F1EA" />
                </svg>

                <div className="mt-5 text-bone">
                  <MekhiaScript text="Law Serr" ipa="[lɔ.sɛ:r]" size="lg" />
                </div>
                <p className="mt-2 font-editorial text-xl italic tracking-wide text-bone/85">
                  Law Serr — Kingdom of Meres
                </p>
              </div>

              <div className="w-full border-t border-bone/15 pt-3 text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/65">
                  {copy.home.plateCaption}
                </p>
              </div>
            </div>

            {copy.home.plateHint && (
              <p className="font-mono text-[11px] leading-relaxed text-ink-muted">
                {copy.home.plateHint}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* TBHX-Style High-Contrast Kinetic Lexicon Ticker */}
      <div
        className="overflow-hidden border-b border-ink bg-ink py-3 text-bone"
        aria-label="Vreyan lexicon ticker"
      >
        <div className="animate-vreyan-marquee items-center gap-8 font-mono text-xs uppercase tracking-[0.2em]">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item.word}-${idx}`}
              className="inline-flex items-center gap-3 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rotate-45 bg-vermilion" />
              <strong className="text-bone">{item.word}</strong>
              <span className="text-bone/50">{item.ipa}</span>
              <span className="text-brass-soft">
                {locale === "th" ? item.th : item.en}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 4-Column Architectural Archive Index Grid */}
      <section
        id="lausier-portals"
        className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:py-24"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-ink/20 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-vermilion">
              {copy.home.indexKicker}
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              {copy.home.indexHeading}
            </h2>
          </div>
          {copy.home.indexSub && (
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              {copy.home.indexSub}
            </p>
          )}
        </div>

        <div className="mt-0 grid grid-cols-1 divide-y divide-ink/15 border-x border-b border-ink/15 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {copy.home.portals.map((portal) => (
            <Link
              key={portal.href}
              href={portal.href}
              className="group flex flex-col justify-between bg-bone p-6 transition-colors duration-200 hover:bg-forest hover:text-bone sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold tracking-[0.18em] text-vermilion">
                    NO. {portal.num}
                  </span>
                  <span
                    className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] ${
                      portal.live
                        ? "border-vermilion bg-vermilion text-bone"
                        : "border-ink/25 text-ink-muted group-hover:border-bone/30 group-hover:text-bone/70"
                    }`}
                  >
                    {portal.live ? copy.home.statusLive : copy.home.statusPrep}
                  </span>
                </div>

                <div className="mt-6 text-ink group-hover:text-bone transition-colors">
                  <MekhiaScript text={portal.vreyan} size="sm" />
                </div>

                <h3 className="font-editorial mt-4 text-2xl font-bold tracking-tight">
                  {portal.title}
                </h3>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brass group-hover:text-brass-soft">
                  {portal.subtitle}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-ink-muted group-hover:text-bone/75">
                  {portal.description}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-ink/12 pt-4 font-mono text-[11px] uppercase tracking-[0.18em] group-hover:border-bone/15">
                <span>{copy.home.openEntry}</span>
                <ArrowUpRight className="h-4 w-4 text-vermilion transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
