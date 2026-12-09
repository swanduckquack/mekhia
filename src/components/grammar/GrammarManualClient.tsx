"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AudioLines,
  BookMarked,
  BookOpen,
  ChevronDown,
  Crown,
  Feather,
  Landmark,
  Workflow,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { TypologySection } from "@/components/grammar/TypologySection";
import { PhonologySection } from "@/components/grammar/PhonologySection";
import { OrthographySection } from "@/components/grammar/OrthographySection";
import { PronounsAndNpSection } from "@/components/grammar/PronounsAndNpSection";
import { VerbsAndClauseSection } from "@/components/grammar/VerbsAndClauseSection";
import type { GrammarReferenceData } from "@/types/grammar";

interface GrammarManualClientProps {
  data: GrammarReferenceData;
}

const SECTIONS = [
  { id: "typology", num: "01", label: "Typology & Genealogy", icon: Landmark },
  { id: "phonology", num: "02", label: "Phonemic Inventory", icon: AudioLines },
  { id: "orthography", num: "03", label: "Mekhia Orthography", icon: Feather },
  { id: "pronouns-np", num: "04", label: "Pronouns & Noun Phrase", icon: Crown },
  { id: "verbs-clause", num: "05", label: "Verbs & Clause Syntax", icon: Workflow },
] as const;

export function GrammarManualClient({ data }: GrammarManualClientProps) {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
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
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const activeSection =
    SECTIONS.find((s) => s.id === activeId) ?? SECTIONS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <header className="relative overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-br from-obsidian-panel via-obsidian-panel to-obsidian p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(124,156,184,0.16)_0%,transparent_70%)] blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
              <BookMarked className="h-3.5 w-3.5 text-gold" />
              <span>Kingdom of Meres &bull; Linguistic Reference Manual</span>
            </div>
            <div className="mt-3 text-gold">
              <MekhiaScript text="Gi Na Fu Me Khi A" size="md" />
            </div>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-[0.12em] text-parchment sm:text-4xl">
              GRAMMAR &amp; MEKHIA SCRIPT REFERENCE
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-parchment-muted">
              A structured descriptive grammar of Modern Vreyan covering
              genealogy, phonology, Mekhia abugida rules, sociolinguistic
              pronouns, and agglutinative clause syntax.
            </p>
          </div>

          <Link
            href="/dictionary"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-gold/45 bg-gold/10 px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-gold-soft transition-colors hover:border-gold hover:bg-gold/20 hover:text-parchment md:self-end"
          >
            <BookOpen className="h-4 w-4 text-gold" />
            <span>Open Lexicon</span>
          </Link>
        </div>
      </header>

      {/* Mobile Collapsible-Pill Navigation */}
      <div className="sticky top-[4.5rem] z-30 mt-6 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          className="flex w-full items-center justify-between rounded-full border border-gold/35 bg-obsidian-panel/95 px-4 py-2.5 text-left shadow-lg backdrop-blur-md"
        >
          <span className="flex items-center gap-2.5 text-xs font-medium text-parchment">
            <span className="rounded-full bg-gold/20 px-2 py-0.5 font-mono text-[10px] text-gold-soft">
              {activeSection.num}
            </span>
            <span className="font-display tracking-wider uppercase">
              {activeSection.label}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-gold transition-transform ${
              mobileMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              aria-label="Grammar sections"
              className="mt-2 rounded-2xl border border-gold/25 bg-obsidian-panel/98 p-2 shadow-2xl backdrop-blur-xl"
            >
              {SECTIONS.map(({ id, num, label, icon: Icon }) => {
                const isActive = activeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleJump(id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors ${
                      isActive
                        ? "bg-gold/15 text-gold-soft"
                        : "text-parchment-muted hover:bg-white/5 hover:text-parchment"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 opacity-80" />
                    <span className="font-mono text-[10px] text-celestial-soft">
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

      {/* Main Two-Column Reference Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-4">
            <nav
              aria-label="Grammar table of contents"
              className="rounded-2xl border border-gold/20 bg-obsidian-panel/85 p-4 backdrop-blur-sm"
            >
              <p className="px-2 font-mono text-[10px] uppercase tracking-[0.22em] text-celestial">
                Contents
              </p>
              <ul className="mt-3 space-y-1">
                {SECTIONS.map(({ id, num, label, icon: Icon }) => {
                  const isActive = activeId === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handleJump(id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                          isActive
                            ? "border-gold/45 bg-gold/15 text-gold-soft shadow-[0_0_16px_rgba(212,175,55,0.12)]"
                            : "border-transparent text-parchment-muted hover:bg-white/5 hover:text-parchment"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" />
                        <span className="font-mono text-[10px] text-celestial-soft">
                          {num}
                        </span>
                        <span className="font-medium leading-snug">
                          {label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="rounded-2xl border border-white/10 bg-obsidian-panel/60 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-soft">
                Cross-Reference
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-parchment-muted">
                Highlighted affixes and pronouns link directly into the{" "}
                <Link
                  href="/dictionary"
                  className="text-celestial-soft underline decoration-celestial/40 underline-offset-2 hover:text-gold-soft"
                >
                  Vreyan Dictionary
                </Link>{" "}
                detail drawer.
              </p>
            </div>
          </div>
        </aside>

        {/* Reference Sections */}
        <div className="space-y-14 lg:col-span-9">
          <TypologySection data={data.typology} />
          <PhonologySection data={data.phonology} />
          <OrthographySection data={data.orthography} />
          <PronounsAndNpSection data={data.pronounsAndNp} />
          <VerbsAndClauseSection data={data.verbsAndClause} />
        </div>
      </div>
    </div>
  );
}
