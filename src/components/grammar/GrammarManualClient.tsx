"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { TypologySection } from "@/components/grammar/TypologySection";
import { PhonologySection } from "@/components/grammar/PhonologySection";
import { OrthographySection } from "@/components/grammar/OrthographySection";
import { PronounsAndNpSection } from "@/components/grammar/PronounsAndNpSection";
import { VerbsAndClauseSection } from "@/components/grammar/VerbsAndClauseSection";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";
import type { GrammarReferenceData } from "@/types/grammar";

interface GrammarManualClientProps {
  dataEn: GrammarReferenceData;
  dataTh: GrammarReferenceData;
}

export function GrammarManualClient({
  dataEn,
  dataTh,
}: GrammarManualClientProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);
  const data = locale === "th" ? dataTh : dataEn;

  const sections = copy.grammar.sections;
  const [activeId, setActiveId] = useState<string>(sections[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const ids = ["typology", "phonology", "orthography", "pronouns-np", "verbs-clause"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeSection =
    sections.find((s) => s.id === activeId) ?? sections[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-10">
      {/* Editorial Monograph Header */}
      <header className="border-b border-ink/25 pb-5 sm:pb-8">
        <div className="flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-vermilion">
              {copy.grammar.kicker}
            </p>
            <div className="mt-2 sm:mt-3 text-ink">
              <MekhiaScript
                text="Gi Na Fu Me Khi A"
                ipa="[gi:.nɑ.fu: mɛ.χi.jɑ]"
                size="md"
              />
            </div>
            <h1 className="font-editorial mt-1.5 sm:mt-2 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {copy.grammar.title}
            </h1>
            {copy.grammar.subtitle && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                {copy.grammar.subtitle}
              </p>
            )}
          </div>

          <Link
            href="/dictionary"
            className="inline-flex shrink-0 items-center gap-2 self-start bg-forest px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-vermilion md:self-end"
          >
            <span>{copy.grammar.openLexicon}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Mobile Collapsible Index Bar (flush under h-14 navbar) */}
      <div className="sticky top-14 z-30 -mx-4 mt-4 border-y border-ink/25 bg-bone/95 backdrop-blur-xs px-4 py-2 sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          className="flex min-h-[42px] w-full items-center justify-between border border-ink bg-bone px-4 py-2.5 text-left"
        >
          <span className="flex items-center gap-2.5 text-xs font-semibold text-ink">
            <span className="bg-vermilion px-1.5 py-0.5 font-mono text-[10px] text-bone">
              {activeSection.num}
            </span>
            <span className="uppercase tracking-[0.12em]">
              {activeSection.label}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-ink transition-transform ${
              mobileMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              aria-label="Grammar sections"
              className="border-x border-b border-ink bg-bone"
            >
              {sections.map(({ id, num, label }) => {
                const isActive = activeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleJump(id)}
                    className={`flex w-full items-center gap-3 border-t border-ink/10 px-4 py-2.5 text-left text-xs ${
                      isActive
                        ? "bg-ink text-bone"
                        : "text-ink-soft hover:bg-paper"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? "text-vermilion" : "text-ink-muted"
                      }`}
                    >
                      {num}
                    </span>
                    <span className="font-medium">{label}</span>
                  </button>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Main Two-Column Monograph Layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Desktop Sticky Index Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-6">
            <nav
              aria-label="Grammar table of contents"
              className="border border-ink/20 bg-paper/55"
            >
              <div className="border-b border-ink/15 bg-forest px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-bone">
                {copy.grammar.contents}
              </div>
              <ul className="divide-y divide-ink/10">
                {sections.map(({ id, num, label }) => {
                  const isActive = activeId === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handleJump(id)}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition-colors ${
                          isActive
                            ? "border-l-4 border-l-vermilion bg-bone font-semibold text-ink"
                            : "text-ink-muted hover:bg-bone/60 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] ${
                            isActive ? "text-vermilion font-bold" : "text-ink-muted"
                          }`}
                        >
                          {num}
                        </span>
                        <span className="leading-snug">{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Five Reference Sections */}
        <div className="space-y-16 lg:col-span-9">
          <TypologySection data={data.typology} locale={locale} />
          <PhonologySection data={data.phonology} locale={locale} />
          <OrthographySection data={data.orthography} locale={locale} />
          <PronounsAndNpSection data={data.pronounsAndNp} locale={locale} />
          <VerbsAndClauseSection data={data.verbsAndClause} locale={locale} />
        </div>
      </div>
    </div>
  );
}
