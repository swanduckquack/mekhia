"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

interface ComingSoonPortalProps {
  title: string;
  titleTh?: string;
  vreyanTitle: string;
  subtitle: string;
  subtitleTh?: string;
  description: string;
  descriptionTh?: string;
  plannedHighlights: string[];
  plannedHighlightsTh?: string[];
}

export function ComingSoonPortal({
  title,
  titleTh,
  vreyanTitle,
  subtitle,
  subtitleTh,
  description,
  descriptionTh,
  plannedHighlights,
  plannedHighlightsTh,
}: ComingSoonPortalProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);

  const displayTitle = locale === "th" && titleTh ? titleTh : title;
  const displaySubtitle = locale === "th" && subtitleTh ? subtitleTh : subtitle;
  const displayDesc = locale === "th" && descriptionTh ? descriptionTh : description;
  const displayHighlights =
    locale === "th" && plannedHighlightsTh ? plannedHighlightsTh : plannedHighlights;

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="border border-ink/25 bg-paper/60 p-8 sm:p-12">
        <div className="flex items-center justify-between border-b border-ink/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em]">
          <span className="text-vermilion">{copy.comingSoon.tag}</span>
          <span className="text-ink-muted">MERES ARCHIVE</span>
        </div>

        <div className="mt-8 text-ink">
          <MekhiaScript text={vreyanTitle} size="lg" />
        </div>

        <h1 className="font-editorial mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          {displayTitle}
        </h1>
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-brass">
          {displaySubtitle}
        </p>

        <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
          {displayDesc}
        </p>

        <div className="mt-8 border border-ink/15 bg-bone p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
            {copy.comingSoon.inPrep}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-soft">
            {displayHighlights.map((item, idx) => (
              <li key={item} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-vermilion">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-vermilion"
          >
            <span>{copy.comingSoon.exploreLexicon}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-bone"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.comingSoon.returnHome}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
