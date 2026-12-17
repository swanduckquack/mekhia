"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

export function Footer() {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);

  return (
    <footer className="border-t border-ink bg-forest-deep text-bone">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-bone/15 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-vermilion">
              {copy.footer.edition}
            </p>
            <p className="font-editorial mt-2 text-2xl font-semibold tracking-[0.06em] text-bone sm:text-3xl">
              {copy.footer.title}
            </p>
            <p className="mt-1.5 max-w-xl text-xs text-bone/65">
              {copy.footer.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-bone/75">
            <Link href="/history" className="hover:text-vermilion transition-colors">
              01 / {copy.nav.history}
            </Link>
            <Link href="/map" className="hover:text-vermilion transition-colors">
              02 / {copy.nav.map}
            </Link>
            <Link href="/characters" className="hover:text-vermilion transition-colors">
              03 / {copy.nav.characters}
            </Link>
            <Link href="/dictionary" className="hover:text-vermilion transition-colors">
              04 / {copy.nav.dictionary}
            </Link>
            <Link href="/grammar" className="hover:text-vermilion transition-colors">
              05 / {copy.nav.grammar}
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/45 sm:flex-row sm:items-center">
          <span>MEKHIA SCRIPTORIUM // LAUSIER</span>
          <span>5,000-YEAR KUDUL ARCHIVE</span>
        </div>
      </div>
    </footer>
  );
}
