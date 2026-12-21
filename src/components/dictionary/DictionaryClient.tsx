"use client";

import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { LexiconDrawer } from "@/components/dictionary/LexiconDrawer";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { formatPos, getUiCopy } from "@/lib/i18n/ui";
import lexiconThData from "@/data/lexicon-th.json";
import type { LexiconDefinition, LexiconEntry, PartOfSpeech } from "@/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
  literal?: string;
  etymology: string;
  exampleEn: string;
}

const lexiconTh = lexiconThData as Record<string, ThaiLexiconOverride>;

interface DictionaryClientProps {
  entries: LexiconEntry[];
}

interface PosFilterGroup {
  id: string;
  matches: PartOfSpeech[] | null;
}

const POS_FILTERS: PosFilterGroup[] = [
  { id: "all", matches: null },
  { id: "roots", matches: ["root"] },
  { id: "nouns", matches: ["n."] },
  { id: "verbs", matches: ["v."] },
  { id: "adjectives", matches: ["adj."] },
  { id: "pronouns", matches: ["pron.", "dem.pron.", "interrog.pron.", "interrog.adv."] },
  { id: "affixes", matches: ["pref.", "suff."] },
  { id: "classifiers-honorifics", matches: ["clf.", "hon."] },
  { id: "proper-nouns", matches: ["prop.n."] },
  { id: "interjections", matches: ["interj."] },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function normalizeForSearch(value: string): string {
  return value.toLowerCase().replace(/[\s-]+/g, "");
}

function getInitialLetter(headword: string): string {
  const cleaned = headword.replace(/^[^a-zA-Z]+/, "");
  return (cleaned[0] ?? "").toUpperCase();
}

export function DictionaryClient({ entries }: DictionaryClientProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selectedPos, setSelectedPos] = useState<string>("all");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(60);
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    searchParams.get("word")
  );

  const entryMap = useMemo(() => {
    const map = new Map<string, LexiconEntry>();
    for (const entry of entries) {
      map.set(entry.slug, entry);
    }
    return map;
  }, [entries]);

  useEffect(() => {
    setActiveSlug(searchParams.get("word"));
  }, [searchParams]);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveSlug(params.get("word"));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const updateUrlSlug = useCallback(
    (slug: string | null) => {
      setActiveSlug(slug);
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (slug) {
        url.searchParams.set("word", slug);
      } else {
        url.searchParams.delete("word");
      }
      window.history.pushState({ word: slug }, "", `${pathname}${url.search}`);
    },
    [pathname]
  );

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      const letter = getInitialLetter(entry.headword);
      if (letter) set.add(letter);
    }
    return set;
  }, [entries]);

  // Reset visible pagination limit whenever filters change
  useEffect(() => {
    setVisibleLimit(60);
  }, [deferredQuery, selectedPos, selectedLetter]);

  const filteredEntries = useMemo(() => {
    const trimmed = deferredQuery.trim();
    const lowerQuery = trimmed.toLowerCase();
    const compactQuery = normalizeForSearch(trimmed);

    const activeGroup = POS_FILTERS.find((g) => g.id === selectedPos);

    const scored: { entry: LexiconEntry; score: number }[] = [];

    for (const entry of entries) {
      if (activeGroup?.matches && !activeGroup.matches.includes(entry.pos)) {
        continue;
      }

      if (selectedLetter && getInitialLetter(entry.headword) !== selectedLetter) {
        continue;
      }

      if (trimmed.length === 0) {
        scored.push({ entry, score: 0 });
        continue;
      }

      const th = lexiconTh[entry.slug];
      const hwLower = entry.headword.toLowerCase();
      const hwCompact = normalizeForSearch(entry.headword);
      const hwThLower = entry.headword_th?.toLowerCase() ?? "";
      const hwThCompact = entry.headword_th ? normalizeForSearch(entry.headword_th) : "";

      let score = 0;
      if (
        hwLower === lowerQuery ||
        hwCompact === compactQuery ||
        (hwThLower && (hwThLower === lowerQuery || hwThCompact === compactQuery))
      ) {
        score = 100;
      } else if (
        hwLower.startsWith(lowerQuery) ||
        hwCompact.startsWith(compactQuery) ||
        (hwThLower && (hwThLower.startsWith(lowerQuery) || hwThCompact.startsWith(compactQuery)))
      ) {
        score = 80;
      } else if (
        hwLower.includes(lowerQuery) ||
        hwCompact.includes(compactQuery) ||
        (hwThLower && (hwThLower.includes(lowerQuery) || hwThCompact.includes(compactQuery)))
      ) {
        score = 60;
      } else if (entry.definitions.some((d) => d.text.toLowerCase().includes(lowerQuery))) {
        score = 45;
      } else {
        const thDefs = entry.definitions_th ?? th?.definitions;
        if (thDefs?.some((d) => d.text.toLowerCase().includes(lowerQuery))) {
          score = 40;
        } else if (
          (entry.literal?.toLowerCase().includes(lowerQuery) ?? false) ||
          (entry.literal_th?.toLowerCase().includes(lowerQuery) ?? false) ||
          (th?.literal?.toLowerCase().includes(lowerQuery) ?? false)
        ) {
          score = 35;
        } else if (
          entry.ipa.toLowerCase().includes(lowerQuery) ||
          normalizeForSearch(entry.ipa).includes(compactQuery)
        ) {
          score = 30;
        } else if (
          (entry.origin?.toLowerCase().includes(lowerQuery) ?? false) ||
          (entry.etymology?.toLowerCase().includes(lowerQuery) ?? false) ||
          (entry.etymology_th?.toLowerCase().includes(lowerQuery) ?? false) ||
          (th?.etymology.toLowerCase().includes(lowerQuery) ?? false)
        ) {
          score = 20;
        }
      }

      if (score > 0) {
        scored.push({ entry, score });
      }
    }

    if (trimmed.length > 0) {
      scored.sort(
        (a, b) =>
          b.score - a.score ||
          a.entry.headword.replace(/^-/, "").localeCompare(b.entry.headword.replace(/^-/, ""))
      );
    }

    return scored.map((s) => s.entry);
  }, [entries, deferredQuery, selectedPos, selectedLetter]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit]
  );

  const activeEntry = activeSlug ? entryMap.get(activeSlug) ?? null : null;

  const hasActiveFilters =
    query.trim().length > 0 || selectedPos !== "all" || selectedLetter !== null;

  const clearAllFilters = () => {
    setQuery("");
    setSelectedPos("all");
    setSelectedLetter(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-10">
      {/* Editorial Catalogue Header */}
      <header className="border-b border-ink/25 pb-5 sm:pb-8">
        <div className="flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-vermilion">
              {copy.dictionary.kicker}
            </p>
            <div className="mt-2 sm:mt-3 text-ink">
              <MekhiaScript
                text="Vi Rre Ya Gi Na Fu"
                ipa="[vi.rɛ:.jɑ gi:.nɑ.fu:]"
                size="md"
              />
            </div>
            <h1 className="font-editorial mt-1.5 sm:mt-2 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {copy.dictionary.title}
            </h1>
            {copy.dictionary.subtitle && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                {copy.dictionary.subtitle}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-baseline justify-between sm:justify-start gap-2 border border-ink/25 bg-paper px-4 py-2.5 sm:px-5 sm:py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              {copy.dictionary.indexedLabel}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-editorial text-2xl sm:text-3xl font-bold text-ink">
                {filteredEntries.length}
              </span>
              <span className="font-mono text-xs text-ink-muted">
                / {entries.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Search & Filter Strip */}
      <section
        aria-label="Dictionary search and filters"
        className="mt-4 sm:mt-6 border border-ink/20 bg-paper/55"
      >
        {/* Search Input (sticky on mobile for quick lookups while scrolling) */}
        <div className="sticky top-14 z-20 md:static relative border-b border-ink/15 bg-bone">
          <Search className="pointer-events-none absolute left-3.5 sm:left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vermilion" />
          <input
            type="text"
            role="searchbox"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.dictionary.searchPlaceholder}
            aria-label={copy.dictionary.searchPlaceholder}
            className="w-full bg-bone py-3.5 pl-10 sm:pl-11 pr-10 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-vermilion"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 sm:p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Part of Speech Filters (horizontal rail on mobile, wrap on desktop) */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible items-center gap-1.5 border-b border-ink/15 px-3 sm:px-4 py-2.5 sm:py-3">
          <span className="shrink-0 mr-1 sm:mr-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {copy.dictionary.posLabel}:
          </span>
          {POS_FILTERS.map((group) => {
            const isSelected = selectedPos === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedPos(group.id)}
                className={`shrink-0 border px-3 py-1.5 md:py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-forest bg-forest text-bone"
                    : "border-ink/15 bg-bone text-ink-soft hover:border-forest"
                }`}
              >
                {copy.dictionary.posFilters[group.id] ?? group.id}
              </button>
            );
          })}
        </div>

        {/* A–Z Quick-Jump Bar (horizontal rail on mobile, wrap on desktop) */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible items-center gap-1 px-3 sm:px-4 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedLetter(null)}
            className={`shrink-0 mr-1 border px-2.5 py-1.5 md:py-1 font-mono text-[11px] font-semibold transition-colors ${
              selectedLetter === null
                ? "border-vermilion bg-vermilion text-bone"
                : "border-ink/15 bg-bone text-ink-muted hover:text-ink"
            }`}
          >
            A–Z
          </button>
          {ALPHABET.map((letter) => {
            const hasEntries = availableLetters.has(letter);
            const isSelected = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasEntries}
                onClick={() =>
                  setSelectedLetter((prev) => (prev === letter ? null : letter))
                }
                className={`shrink-0 h-8 w-8 md:h-7 md:w-7 font-mono text-xs transition-colors ${
                  isSelected
                    ? "bg-ink font-bold text-bone"
                    : hasEntries
                    ? "border border-ink/12 bg-bone text-ink hover:border-ink"
                    : "cursor-default text-ink-muted/30"
                }`}
              >
                {letter}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="shrink-0 ml-auto inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-vermilion hover:underline"
            >
              <X className="h-3 w-3" />
              {copy.dictionary.reset}
            </button>
          )}
        </div>
      </section>

      {/* Lexicon Table */}
      <section aria-label="Lexicon entries" className="mt-6">
        {filteredEntries.length === 0 ? (
          <div className="border border-ink/20 bg-paper/50 px-6 py-16 text-center">
            <p className="font-editorial text-2xl font-semibold text-ink">
              {copy.dictionary.emptyTitle}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {copy.dictionary.emptySub}
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-bone hover:bg-vermilion"
            >
              {copy.dictionary.clearAll}
            </button>
          </div>
        ) : (
          <div className="border border-ink/25 bg-bone">
            {/* Desktop Header */}
            <div className="hidden grid-cols-12 gap-4 border-b border-ink/25 bg-forest px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone md:grid">
              <div className="col-span-2">{copy.dictionary.colHeadword}</div>
              <div className="col-span-2">{copy.dictionary.colScript}</div>
              <div className="col-span-2">{copy.dictionary.colIpa}</div>
              <div className="col-span-1">{copy.dictionary.colPos}</div>
              <div className="col-span-3">{copy.dictionary.colDef}</div>
              <div className="col-span-2">{copy.dictionary.colLiteral}</div>
            </div>

            {/* Rows */}
            <ul className="divide-y divide-ink/12">
              {visibleEntries.map((entry) => {
                const isSelected = activeSlug === entry.slug;
                const th = lexiconTh[entry.slug];
                const defsEn = entry.definitions;
                const defsTh = entry.definitions_th ?? th?.definitions ?? [];
                const activeDefs =
                  locale === "th" && defsTh.length > 0 ? defsTh : defsEn;
                const meaningText = activeDefs.map((d) => d.text).join("; ");
                const literalText =
                  locale === "th"
                    ? entry.literal_th ?? th?.literal ?? entry.literal ?? null
                    : entry.literal ?? null;

                return (
                  <li key={entry.slug}>
                    <button
                      type="button"
                      onClick={() => updateUrlSlug(entry.slug)}
                      className={`group grid w-full grid-cols-1 gap-2 px-4 py-3.5 text-left transition-colors active:bg-paper md:grid-cols-12 md:items-center md:gap-4 md:px-6 md:py-4 ${
                        isSelected
                          ? "bg-paper border-l-4 border-l-vermilion"
                          : "hover:bg-paper/70"
                      }`}
                    >
                      {/* Headword */}
                      <div className="flex items-center justify-between gap-2 md:col-span-2 md:block">
                        <span className="font-editorial text-xl font-bold text-ink group-hover:text-vermilion transition-colors">
                          {locale === "th" && entry.headword_th
                            ? entry.headword_th
                            : entry.headword}
                        </span>
                        <span className="shrink-0 border border-ink/25 bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-ink md:hidden">
                          {formatPos(entry.pos, locale)}
                        </span>
                      </div>

                      {/* Mobile paired Mekhia + IPA row */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:hidden">
                        <div className="text-ink">
                          <MekhiaScript text={entry.headword} ipa={entry.ipa} size="sm" />
                        </div>
                        <span className="font-ipa text-xs tracking-wide text-brass">
                          {entry.ipa}
                        </span>
                      </div>

                      {/* Desktop Mekhia Script */}
                      <div className="hidden text-ink md:col-span-2 md:block">
                        <MekhiaScript text={entry.headword} ipa={entry.ipa} size="sm" />
                      </div>

                      {/* Desktop IPA */}
                      <div className="hidden font-ipa text-sm tracking-wide text-brass md:col-span-2 md:block">
                        {entry.ipa}
                      </div>

                      {/* Desktop POS */}
                      <div className="hidden md:col-span-1 md:block">
                        <span className="inline-block border border-ink/25 bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                          {formatPos(entry.pos, locale)}
                        </span>
                      </div>

                      {/* Selected-Language Definition */}
                      <div className="flex items-center justify-between gap-3 md:col-span-3 md:block">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="line-clamp-2 md:line-clamp-none md:truncate text-sm text-ink-soft">
                            {meaningText || "—"}
                          </p>
                          {literalText && (
                            <p className="text-xs italic text-brass md:hidden">
                              <span className="font-mono not-italic text-[10px] uppercase tracking-[0.08em] text-ink-muted mr-1">
                                {copy.dictionary.literalPrefix}
                              </span>
                              &ldquo;{literalText}&rdquo;
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion md:hidden" />
                      </div>

                      {/* Desktop Literal ("lit.") Column */}
                      <div className="hidden md:col-span-2 md:flex items-center justify-between gap-2">
                        {literalText ? (
                          <span className="truncate text-xs italic text-brass">
                            <span className="font-mono not-italic text-[10px] text-ink-muted mr-1">
                              {copy.dictionary.literalPrefix}
                            </span>
                            &ldquo;{literalText}&rdquo;
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-ink-muted/40">—</span>
                        )}
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {filteredEntries.length > visibleLimit && (
              <div className="border-t border-ink/15 bg-paper/50 p-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 80)}
                  className="border border-ink bg-bone px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-bone"
                >
                  {locale === "th"
                    ? `แสดงเพิ่มเติม (เหลืออีก ${filteredEntries.length - visibleLimit} คำ)`
                    : `Load More (${filteredEntries.length - visibleLimit} remaining)`}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Slide-Out Archival Dossier Drawer */}
      <LexiconDrawer
        entry={activeEntry}
        entryMap={entryMap}
        onClose={() => updateUrlSlug(null)}
        onSelectSlug={(slug) => updateUrlSlug(slug)}
      />
    </div>
  );
}
