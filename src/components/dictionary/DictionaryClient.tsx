"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { LexiconDrawer } from "@/components/dictionary/LexiconDrawer";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";
import lexiconThData from "@/data/lexicon-th.json";
import type { LexiconDefinition, LexiconEntry, PartOfSpeech } from "@/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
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
  { id: "nouns", matches: ["n."] },
  { id: "verbs", matches: ["v."] },
  { id: "adjectives", matches: ["adj."] },
  { id: "pronouns", matches: ["pron.", "dem.pron.", "interrog.pron."] },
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
  const [selectedPos, setSelectedPos] = useState<string>("all");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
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

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim();
    const lowerQuery = trimmed.toLowerCase();
    const compactQuery = normalizeForSearch(trimmed);

    const activeGroup = POS_FILTERS.find((g) => g.id === selectedPos);

    return entries.filter((entry) => {
      if (activeGroup?.matches && !activeGroup.matches.includes(entry.pos)) {
        return false;
      }

      if (selectedLetter && getInitialLetter(entry.headword) !== selectedLetter) {
        return false;
      }

      if (trimmed.length > 0) {
        const th = lexiconTh[entry.slug];

        const headwordMatches =
          entry.headword.toLowerCase().includes(lowerQuery) ||
          normalizeForSearch(entry.headword).includes(compactQuery);

        const ipaMatches =
          entry.ipa.toLowerCase().includes(lowerQuery) ||
          normalizeForSearch(entry.ipa).includes(compactQuery);

        const enDefMatches = entry.definitions.some((d) =>
          d.text.toLowerCase().includes(lowerQuery)
        );

        const thDefMatches = th
          ? th.definitions.some((d) => d.text.toLowerCase().includes(lowerQuery))
          : false;

        const etymologyMatches =
          (entry.etymology?.toLowerCase().includes(lowerQuery) ?? false) ||
          (th?.etymology.toLowerCase().includes(lowerQuery) ?? false);

        if (
          !headwordMatches &&
          !ipaMatches &&
          !enDefMatches &&
          !thDefMatches &&
          !etymologyMatches
        ) {
          return false;
        }
      }

      return true;
    });
  }, [entries, query, selectedPos, selectedLetter]);

  const activeEntry = activeSlug ? entryMap.get(activeSlug) ?? null : null;

  const hasActiveFilters =
    query.trim().length > 0 || selectedPos !== "all" || selectedLetter !== null;

  const clearAllFilters = () => {
    setQuery("");
    setSelectedPos("all");
    setSelectedLetter(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
      {/* Editorial Catalogue Header */}
      <header className="border-b border-ink/25 pb-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-vermilion">
              {copy.dictionary.kicker}
            </p>
            <div className="mt-3 text-ink">
              <MekhiaScript text="Ve Ray An Gi Na Fu" size="md" />
            </div>
            <h1 className="font-editorial mt-2 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              {copy.dictionary.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              {copy.dictionary.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 items-baseline gap-2 border border-ink/25 bg-paper px-5 py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              {copy.dictionary.indexedLabel}
            </span>
            <span className="font-editorial text-3xl font-bold text-ink">
              {filteredEntries.length}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              / {entries.length}
            </span>
          </div>
        </div>
      </header>

      {/* Search & Filter Strip */}
      <section
        aria-label="Dictionary search and filters"
        className="mt-6 border border-ink/20 bg-paper/55"
      >
        {/* Search Input */}
        <div className="relative border-b border-ink/15">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vermilion" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.dictionary.searchPlaceholder}
            aria-label={copy.dictionary.searchPlaceholder}
            className="w-full bg-bone py-3.5 pl-11 pr-10 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-vermilion"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Part of Speech Filters */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-ink/15 px-4 py-3">
          <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {copy.dictionary.posLabel}:
          </span>
          {POS_FILTERS.map((group) => {
            const isSelected = selectedPos === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedPos(group.id)}
                className={`border px-3 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-bone"
                    : "border-ink/15 bg-bone text-ink-soft hover:border-ink"
                }`}
              >
                {copy.dictionary.posFilters[group.id] ?? group.id}
              </button>
            );
          })}
        </div>

        {/* A–Z Quick-Jump Bar */}
        <div className="flex flex-wrap items-center gap-1 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedLetter(null)}
            className={`mr-1 border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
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
                className={`h-7 w-7 font-mono text-xs transition-colors ${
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
              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-vermilion hover:underline"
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
            <div className="hidden grid-cols-12 gap-4 border-b border-ink/25 bg-ink px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone md:grid">
              <div className="col-span-3">{copy.dictionary.colHeadword}</div>
              <div className="col-span-2">{copy.dictionary.colScript}</div>
              <div className="col-span-2">{copy.dictionary.colIpa}</div>
              <div className="col-span-1">{copy.dictionary.colPos}</div>
              <div className="col-span-4">{copy.dictionary.colDef}</div>
            </div>

            {/* Rows */}
            <ul className="divide-y divide-ink/12">
              {filteredEntries.map((entry) => {
                const isSelected = activeSlug === entry.slug;
                const th = lexiconTh[entry.slug];
                const defs = locale === "th" && th ? th.definitions : entry.definitions;
                const primaryDef = defs[0];
                const extraCount = defs.length - 1;

                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => updateUrlSlug(entry.slug)}
                      className={`group grid w-full grid-cols-1 gap-2.5 px-5 py-4 text-left transition-colors md:grid-cols-12 md:items-center md:gap-4 md:px-6 ${
                        isSelected
                          ? "bg-paper border-l-4 border-l-vermilion"
                          : "hover:bg-paper/70"
                      }`}
                    >
                      {/* Headword */}
                      <div className="flex items-center justify-between md:col-span-3 md:block">
                        <span className="font-editorial text-xl font-bold text-ink group-hover:text-vermilion transition-colors">
                          {entry.headword}
                        </span>
                        <span className="border border-ink/25 bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-ink md:hidden">
                          {entry.pos}
                        </span>
                      </div>

                      {/* Mekhia Script */}
                      <div className="text-ink md:col-span-2">
                        <MekhiaScript text={entry.headword} size="sm" />
                      </div>

                      {/* IPA */}
                      <div className="font-mono text-xs text-brass md:col-span-2 md:text-sm">
                        {entry.ipa}
                      </div>

                      {/* POS */}
                      <div className="hidden md:col-span-1 md:block">
                        <span className="inline-block border border-ink/25 bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                          {entry.pos}
                        </span>
                      </div>

                      {/* Primary Definition */}
                      <div className="flex items-center justify-between gap-3 md:col-span-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-ink-soft">
                            {primaryDef?.text ?? "—"}
                          </p>
                          {extraCount > 0 && (
                            <span className="mt-0.5 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-vermilion">
                              +{extraCount}{" "}
                              {extraCount === 1
                                ? copy.dictionary.moreSense
                                : copy.dictionary.moreSenses}
                            </span>
                          )}
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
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
