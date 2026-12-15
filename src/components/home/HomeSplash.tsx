"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { LausierCompassPlate } from "@/components/home/LausierCompassPlate";
import {
  BrassCornerBrackets,
  RibbonBookmark,
  WaxSealMark,
} from "@/components/common/VintageCraft";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

interface HomeSplashProps {
  entryCount: number;
}

const TICKER_ITEMS = [
  { word: "A ZU", ipa: "[ɑ.zu:]", en: "HEART", th: "หัวใจ" },
  { word: "I RRA", ipa: "[i:.rɑ]", en: "LIGHT", th: "แสงสว่าง" },
  { word: "LAW SERR", ipa: "[lɔ.sɛ:r]", en: "LAUSIER", th: "ทวีปโลซิเอร์" },
  { word: "TAY VAS TRRA", ipa: "[teɪ.vɑs.trɑ]", en: "ORDER OF VERITEA", th: "ภาคีเวริเทีย" },
  { word: "KHRRA MI", ipa: "[χrɑ:.mi]", en: "YOUR GRACE", th: "ท่านดยุก" },
  { word: "A ZU BIKH", ipa: "[ɑ.zu.bi:χ]", en: "THANK YOU", th: "ขอบคุณ (ทางการ)" },
  { word: "RRE", ipa: "[rɛ]", en: "1ST ROYAL", th: "ข้าพเจ้า (ราชาศัพท์)" },
];

export function HomeSplash({ entryCount }: HomeSplashProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);

  const scrollToPortals = () => {
    const el = document.getElementById("lausier-portals");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-bone text-ink">
      {/* Antique Editorial Cover (Open Bound Compendium Spread) */}
      <section className="relative mx-auto max-w-[1440px] border-b border-ink/20">
        {/* Soft bound book-spine gutter down the center seam on desktop */}
        <div
          aria-hidden="true"
          className="book-spine-gutter pointer-events-none absolute inset-y-0 left-[58.3333%] z-10 hidden w-12 -translate-x-1/2 lg:block"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Page: Titleplate */}
          <div className="relative flex flex-col justify-between border-b border-ink/20 p-5 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-14">
            {/* Subtle hanging crimson ribbon bookmark */}
            <RibbonBookmark
              height={34}
              className="absolute right-8 top-0 hidden sm:block opacity-90"
            />
            {/* Top Issue Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-ink/15 pb-3.5 sm:pb-4">
              <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] sm:tracking-[0.2em] text-vermilion">
                {copy.home.issueTag}
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                {entryCount} {locale === "th" ? "คำศัพท์" : "ENTRIES"}
              </span>
            </div>

            {/* Centerpiece Title Block */}
            <div className="my-8 sm:my-16">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-4 sm:mb-5 inline-flex items-center gap-3 border border-ink/20 bg-paper px-3.5 py-1.5 sm:px-4 sm:py-2 text-ink"
              >
                <span className="h-2 w-2 bg-vermilion" aria-hidden="true" />
                <MekhiaScript text="Vi Rre Ya" ipa="[vi.rɛ:.jɑ]" size="md" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06 }}
                className="font-editorial text-[2.65rem] font-bold leading-[0.94] sm:leading-[0.9] tracking-[-0.02em] text-ink sm:text-[5.25rem] xl:text-[6.25rem]"
              >
                {locale === "th" ? (
                  <>
                    สารานุกรม
                    <span className="block font-normal italic text-vermilion text-3xl sm:text-5xl xl:text-6xl mt-1.5 sm:mt-2 tracking-normal">
                      แห่งโลซิเอร์
                    </span>
                  </>
                ) : (
                  <>
                    THE LAUSIER
                    <span className="block font-normal italic text-vermilion text-[2.25rem] sm:text-6xl xl:text-[4.5rem] mt-1 tracking-normal">
                      Compendium
                    </span>
                  </>
                )}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                className="mt-4 sm:mt-6 font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] text-brass"
              >
                {copy.home.subtitle}
              </motion.p>

              {/* Sharp Architectural CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-6 sm:mt-9 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
              >
                <Link
                  href="/dictionary"
                  className="group inline-flex min-h-[46px] items-center justify-center sm:justify-start gap-2 sm:gap-3 bg-forest px-4 sm:px-6 py-3 sm:py-3.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-bone transition-colors hover:bg-vermilion"
                >
                  <span>{copy.home.ctaLexicon}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <button
                  type="button"
                  onClick={scrollToPortals}
                  className="group inline-flex min-h-[46px] items-center justify-center sm:justify-start gap-2 sm:gap-3 border border-ink bg-bone px-4 sm:px-6 py-3 sm:py-3.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink transition-colors hover:bg-paper"
                >
                  <span>{copy.home.ctaPortals}</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0 text-vermilion transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>
              </motion.div>
            </div>

            {/* Bottom Metadata Ledger + Archival Wax Seal */}
            <div className="flex items-end justify-between gap-4 border-t border-ink/15 pt-4 sm:pt-5">
              <div className="grid flex-1 grid-cols-3 gap-3 sm:gap-4">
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
              <WaxSealMark size="md" className="hidden sm:block opacity-90" />
            </div>
          </div>

          {/* Right Column: Interactive Compass Rose of Lausier */}
          <div className="flex flex-col justify-between bg-paper/70 p-4 sm:p-10 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span>{locale === "th" ? "เข็มทิศแห่งโลซิเอร์" : "COMPASS OF LAUSIER"}</span>
              <span>34&deg;S / MERES</span>
            </div>

            <LausierCompassPlate />
          </div>
        </div>
      </section>

      {/* High-Contrast Kinetic Lexicon Ticker */}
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
              <span className="font-ipa text-bone/55">{item.ipa}</span>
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
        className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-16 lg:py-24"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-ink/20 pb-5 sm:pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-vermilion">
              {copy.home.indexKicker}
            </p>
            <h2 className="font-editorial mt-1.5 sm:mt-2 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {copy.home.indexHeading}
            </h2>
          </div>
        </div>

        <div className="mt-0 grid grid-cols-1 divide-y divide-ink/15 border-x border-b border-ink/15 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {copy.home.portals.map((portal) => (
            <Link
              key={portal.href}
              href={portal.href}
              className="group relative flex flex-col justify-between bg-bone p-6 transition-colors duration-200 hover:bg-forest hover:text-bone sm:p-7"
            >
              <BrassCornerBrackets
                size="sm"
                className="opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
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
