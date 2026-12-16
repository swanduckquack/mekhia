"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  GraduationCap,
  ScrollText,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import {
  BrassCornerBrackets,
  RibbonBookmark,
  WaxSealMark,
} from "@/components/common/VintageCraft";
import { StudyDesk } from "@/components/grammar/StudyDesk";
import { TypologySection } from "@/components/grammar/TypologySection";
import { PhonologySection } from "@/components/grammar/PhonologySection";
import { OrthographySection } from "@/components/grammar/OrthographySection";
import { PronounsAndNpSection } from "@/components/grammar/PronounsAndNpSection";
import { VerbsAndClauseSection } from "@/components/grammar/VerbsAndClauseSection";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";
import type { LexiconEntry } from "@/types/database";
import type { GrammarReferenceData } from "@/types/grammar";

interface GrammarManualClientProps {
  dataEn: GrammarReferenceData;
  dataTh: GrammarReferenceData;
  entries: LexiconEntry[];
}

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V"];
const THAI_NUMERALS = ["๑", "๒", "๓", "๔", "๕"];

export function GrammarManualClient({
  dataEn,
  dataTh,
  entries,
}: GrammarManualClientProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const copy = getUiCopy(locale);
  const data = isTh ? dataTh : dataEn;
  const prefersReducedMotion = useReducedMotion();

  const sections = copy.grammar.sections;
  const [workspace, setWorkspace] = useState<"reference" | "study">("reference");
  const [viewMode, setViewMode] = useState<"folio" | "all">("folio");
  const [activeId, setActiveId] = useState<string>(sections[0].id);
  const [turnDirection, setTurnDirection] = useState<1 | -1>(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const folioTopRef = useRef<HTMLDivElement | null>(null);

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId)
  );
  const activeSection = sections[activeIndex] ?? sections[0];

  // Track active section via IntersectionObserver only in "View All" mode
  useEffect(() => {
    if (viewMode !== "all") return;
    const ids = [
      "typology",
      "phonology",
      "orthography",
      "pronouns-np",
      "verbs-clause",
    ];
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
  }, [viewMode]);

  const handleJump = useCallback(
    (id: string) => {
      const nextIdx = sections.findIndex((s) => s.id === id);
      if (nextIdx !== -1 && nextIdx !== activeIndex) {
        setTurnDirection(nextIdx > activeIndex ? 1 : -1);
      }
      setActiveId(id);
      setMobileMenuOpen(false);

      if (viewMode === "all") {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (folioTopRef.current) {
        const rect = folioTopRef.current.getBoundingClientRect();
        if (rect.top < 72 || rect.top > window.innerHeight * 0.45) {
          folioTopRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    },
    [sections, activeIndex, viewMode]
  );

  // Subtle keyboard arrow turning in Folio mode (ignores inputs/textareas)
  useEffect(() => {
    if (workspace !== "reference" || viewMode !== "folio") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" && activeIndex < sections.length - 1) {
        handleJump(sections[activeIndex + 1].id);
      } else if (e.key === "ArrowLeft" && activeIndex > 0) {
        handleJump(sections[activeIndex - 1].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, activeIndex, sections, handleJump]);

  const renderChapter = (id: string) => {
    switch (id) {
      case "typology":
        return <TypologySection data={data.typology} locale={locale} />;
      case "phonology":
        return <PhonologySection data={data.phonology} locale={locale} />;
      case "orthography":
        return <OrthographySection data={data.orthography} locale={locale} />;
      case "pronouns-np":
        return <PronounsAndNpSection data={data.pronounsAndNp} locale={locale} />;
      case "verbs-clause":
        return <VerbsAndClauseSection data={data.verbsAndClause} locale={locale} />;
      default:
        return null;
    }
  };

  const prevSection = activeIndex > 0 ? sections[activeIndex - 1] : null;
  const nextSection =
    activeIndex < sections.length - 1 ? sections[activeIndex + 1] : null;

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

          <div className="flex flex-wrap items-center gap-2 self-start md:self-end">
            {/* Primary Workspace Switch: Reference vs Study Desk */}
            <div className="inline-flex border border-ink/30 bg-paper">
              <button
                type="button"
                onClick={() => setWorkspace("reference")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  workspace === "reference"
                    ? "bg-vermilion text-bone"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{isTh ? "คู่มือ" : "Reference"}</span>
              </button>
              <button
                type="button"
                onClick={() => setWorkspace("study")}
                className={`inline-flex items-center gap-1.5 border-l border-ink/20 px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  workspace === "study"
                    ? "bg-vermilion text-bone"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>{isTh ? "โต๊ะฝึกฝน" : "Study Desk"}</span>
              </button>
            </div>

            {/* Folio Pages vs View All Toggle (only in Reference workspace) */}
            {workspace === "reference" && (
              <div className="inline-flex border border-ink/25 bg-paper">
                <button
                  type="button"
                  onClick={() => setViewMode("folio")}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    viewMode === "folio"
                      ? "bg-forest text-bone"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{isTh ? "ทีละบท" : "Folio"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("all")}
                  className={`inline-flex items-center gap-1.5 border-l border-ink/20 px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    viewMode === "all"
                      ? "bg-forest text-bone"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span>{isTh ? "ทั้งหมด" : "View All"}</span>
                </button>
              </div>
            )}

            <Link
              href="/dictionary"
              className="inline-flex shrink-0 items-center gap-2 bg-forest px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-vermilion"
            >
              <span>{copy.grammar.openLexicon}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {workspace === "study" ? (
        <StudyDesk entries={entries} />
      ) : (
      <>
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
                    className={`flex w-full items-center gap-3 border-t border-ink/10 px-4 py-3 text-left text-xs ${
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
      <div
        ref={folioTopRef}
        className="mt-6 sm:mt-8 grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-12 scroll-mt-20"
      >
        {/* Desktop Sticky Index Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-6">
            <nav
              aria-label="Grammar table of contents"
              className="border border-ink/20 bg-paper/55"
            >
              <div className="flex items-center justify-between border-b border-ink/15 bg-forest px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-bone">
                <span>{copy.grammar.contents}</span>
                {viewMode === "folio" && (
                  <span className="text-bone/70">
                    {isTh
                      ? `${THAI_NUMERALS[activeIndex]}/${THAI_NUMERALS[sections.length - 1]}`
                      : `${ROMAN_NUMERALS[activeIndex]} / ${ROMAN_NUMERALS[sections.length - 1]}`}
                  </span>
                )}
              </div>
              <ul className="divide-y divide-ink/10">
                {sections.map(({ id, num, label }) => {
                  const isActive = activeId === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handleJump(id)}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? "border-l-4 border-l-vermilion bg-bone font-semibold text-ink"
                            : "text-ink-muted hover:bg-bone/60 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] ${
                            isActive
                              ? "text-vermilion font-bold"
                              : "text-ink-muted"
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

        {/* Reference Content: Folio Page-Turn Mode OR Full Manuscript Mode */}
        <div className="lg:col-span-9">
          {viewMode === "folio" ? (
            <div
              className="relative border border-ink/25 bg-bone overflow-hidden"
              style={{ perspective: "1400px" }}
            >
              {/* Subtle Left Book-Spine Binding Shadow */}
              <div
                aria-hidden="true"
                className="folio-left-binding pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-7 lg:block"
              />
              <BrassCornerBrackets size="sm" />
              <RibbonBookmark
                height={30}
                className="absolute right-6 top-0 z-10 hidden sm:block opacity-90"
              />

              {/* Top Folio Running Head */}
              <div className="flex items-center justify-between border-b border-ink/15 bg-paper/55 px-5 py-2.5 sm:px-8 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                <span>
                  {isTh
                    ? `หน้า ${THAI_NUMERALS[activeIndex]} จาก ${THAI_NUMERALS[sections.length - 1]}`
                    : `FOLIO ${ROMAN_NUMERALS[activeIndex]} OF ${ROMAN_NUMERALS[sections.length - 1]}`}
                </span>
                <span className="pr-8 sm:pr-10 text-brass">
                  {activeSection.num} · {activeSection.label}
                </span>
              </div>

              {/* Smooth Directional Paper-Turn Stage */}
              <div className="px-4 py-6 sm:px-8 sm:py-8 lg:pl-10">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeSection.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            x: turnDirection * 22,
                            rotateY: turnDirection * -3.5,
                          }
                    }
                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            x: turnDirection * -22,
                            rotateY: turnDirection * 3.5,
                          }
                    }
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: "left center" }}
                  >
                    {renderChapter(activeSection.id)}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Folio Page-Turn Bar */}
              <div className="flex items-center justify-between gap-3 border-t border-ink/20 bg-paper/65 px-4 py-3.5 sm:px-8">
                {prevSection ? (
                  <button
                    type="button"
                    onClick={() => handleJump(prevSection.id)}
                    className="group inline-flex min-h-[40px] items-center gap-2 border border-ink/25 bg-bone px-3.5 py-2 text-left transition-colors hover:border-ink hover:bg-forest hover:text-bone cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-vermilion transition-transform group-hover:-translate-x-0.5 group-hover:text-bone" />
                    <span className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.18em] opacity-65">
                        {isTh ? "บทก่อนหน้า" : "Previous"}
                      </span>
                      <span className="block truncate text-xs font-semibold">
                        {prevSection.num} {prevSection.label}
                      </span>
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <WaxSealMark size="sm" className="opacity-80" />
                  </div>
                )}

                {nextSection ? (
                  <button
                    type="button"
                    onClick={() => handleJump(nextSection.id)}
                    className="group ml-auto inline-flex min-h-[40px] items-center gap-2 border border-ink/25 bg-bone px-3.5 py-2 text-right transition-colors hover:border-ink hover:bg-forest hover:text-bone cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.18em] opacity-65">
                        {isTh ? "บทถัดไป" : "Next Folio"}
                      </span>
                      <span className="block truncate text-xs font-semibold">
                        {nextSection.num} {nextSection.label}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-vermilion transition-transform group-hover:translate-x-0.5 group-hover:text-bone" />
                  </button>
                ) : (
                  <div className="ml-auto flex items-center gap-2">
                    <WaxSealMark size="sm" className="opacity-85" />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-16">
              <TypologySection data={data.typology} locale={locale} />
              <PhonologySection data={data.phonology} locale={locale} />
              <OrthographySection data={data.orthography} locale={locale} />
              <PronounsAndNpSection
                data={data.pronounsAndNp}
                locale={locale}
              />
              <VerbsAndClauseSection
                data={data.verbsAndClause}
                locale={locale}
              />
            </div>
          )}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
