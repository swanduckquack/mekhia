"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BookOpen, ChevronRight, Filter, Search, X } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { LexiconDrawer } from "@/components/dictionary/LexiconDrawer";
import type { LexiconEntry, PartOfSpeech } from "@/types/database";

interface DictionaryClientProps {
  entries: LexiconEntry[];
}

interface PosFilterGroup {
  id: string;
  label: string;
  matches: PartOfSpeech[] | null; // null = All
}

const POS_FILTERS: PosFilterGroup[] = [
  { id: "all", label: "All", matches: null },
  { id: "nouns", label: "Nouns", matches: ["n."] },
  { id: "verbs", label: "Verbs", matches: ["v."] },
  { id: "adjectives", label: "Adjectives", matches: ["adj."] },
  {
    id: "pronouns",
    label: "Pronouns",
    matches: ["pron.", "dem.pron.", "interrog.pron."],
  },
  { id: "affixes", label: "Affixes", matches: ["pref.", "suff."] },
  {
    id: "classifiers-honorifics",
    label: "Classifiers & Honorifics",
    matches: ["clf.", "hon."],
  },
  { id: "proper-nouns", label: "Proper Nouns", matches: ["prop.n."] },
  { id: "interjections", label: "Interjections", matches: ["interj."] },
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

  // Keep drawer synced with URL query param on navigation / popstate
  useEffect(() => {
    const paramSlug = searchParams.get("word");
    setActiveSlug(paramSlug);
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

  // Determine which letters exist in the full lexicon so A-Z bar highlights populated initials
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
      // POS filter
      if (activeGroup?.matches && !activeGroup.matches.includes(entry.pos)) {
        return false;
      }

      // Alphabetical quick-jump filter
      if (selectedLetter && getInitialLetter(entry.headword) !== selectedLetter) {
        return false;
      }

      // Instant search across Headword (case/space-insensitive), English definitions, and IPA
      if (trimmed.length > 0) {
        const headwordMatches =
          entry.headword.toLowerCase().includes(lowerQuery) ||
          normalizeForSearch(entry.headword).includes(compactQuery);

        const ipaMatches =
          entry.ipa.toLowerCase().includes(lowerQuery) ||
          normalizeForSearch(entry.ipa).includes(compactQuery);

        const definitionMatches = entry.definitions.some((d) =>
          d.text.toLowerCase().includes(lowerQuery)
        );

        const etymologyMatches = entry.etymology
          ? entry.etymology.toLowerCase().includes(lowerQuery)
          : false;

        if (
          !headwordMatches &&
          !ipaMatches &&
          !definitionMatches &&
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <header className="relative overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-br from-obsidian-panel via-obsidian-panel to-obsidian p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,transparent_70%)] blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-celestial">
              <BookOpen className="h-3.5 w-3.5 text-gold" />
              <span>Kingdom of Meres &bull; Living Lexicon</span>
            </div>
            <div className="mt-3 text-gold">
              <MekhiaScript text="Ve Ray An Gi Na Fu" size="md" />
            </div>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-[0.12em] text-parchment sm:text-4xl">
              VREYAN DICTIONARY
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-parchment-muted">
              Search across romanized headwords, IPA transcriptions, and English
              glosses. Select any entry to inspect its Mekhia script rendering,
              morphology, and usage examples.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start md:self-end">
            <div className="rounded-xl border border-gold/20 bg-obsidian/80 px-4 py-2.5 text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-parchment-muted">
                Indexed Entries
              </p>
              <p className="font-display text-2xl font-bold text-gold-soft">
                {filteredEntries.length}
                <span className="ml-1 text-sm font-normal text-parchment-muted">
                  / {entries.length}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Search & Filter Controls */}
      <section
        aria-label="Dictionary search and filters"
        className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-obsidian-panel/75 p-4 backdrop-blur-sm sm:p-5"
      >
        {/* Instant Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/75" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Vreyan headword (e.g. A Zu, azu), English meaning (e.g. light, passive), or IPA (e.g. χrɑ)..."
            aria-label="Search Vreyan dictionary"
            className="w-full rounded-xl border border-gold/20 bg-obsidian py-3 pl-11 pr-10 text-sm text-parchment placeholder:text-parchment-muted/70 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-parchment-muted hover:text-parchment"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Part of Speech Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-parchment-muted">
            <Filter className="h-3.5 w-3.5 text-celestial" />
            POS:
          </span>
          {POS_FILTERS.map((group) => {
            const isSelected = selectedPos === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedPos(group.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  isSelected
                    ? "border-gold bg-gold/20 text-gold-soft shadow-[0_0_14px_rgba(212,175,55,0.18)]"
                    : "border-white/10 bg-obsidian/70 text-parchment-muted hover:border-gold/35 hover:text-parchment"
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {/* A–Z Quick-Jump Bar */}
        <div className="flex flex-wrap items-center gap-1 border-t border-white/8 pt-3">
          <button
            type="button"
            onClick={() => setSelectedLetter(null)}
            className={`mr-1 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
              selectedLetter === null
                ? "border-celestial/60 bg-celestial/20 text-celestial-soft"
                : "border-white/10 bg-obsidian text-parchment-muted hover:text-parchment"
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
                className={`h-7 w-7 rounded-md font-mono text-xs transition-colors ${
                  isSelected
                    ? "border border-gold bg-gold/25 font-semibold text-gold-soft"
                    : hasEntries
                    ? "border border-white/8 bg-obsidian/70 text-parchment hover:border-gold/40 hover:text-gold-soft"
                    : "cursor-default text-parchment-muted/25"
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
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-xs text-celestial-soft hover:text-gold-soft"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Lexicon List View */}
      <section aria-label="Lexicon entries" className="mt-6">
        {filteredEntries.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-obsidian-panel/60 px-6 py-16 text-center">
            <p className="font-display text-lg text-parchment">
              No Vreyan entries match your current filter.
            </p>
            <p className="mt-2 text-sm text-parchment-muted">
              Try broadening your search term or resetting the Part of Speech
              and A–Z filters.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-lg border border-gold/50 bg-gold/15 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-gold-soft hover:bg-gold/25"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gold/15 bg-obsidian-panel/80">
            {/* Desktop Table Header */}
            <div className="hidden grid-cols-12 gap-4 border-b border-white/10 bg-obsidian/70 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-parchment-muted md:grid">
              <div className="col-span-3">Headword</div>
              <div className="col-span-2">Mekhia Script</div>
              <div className="col-span-2">IPA</div>
              <div className="col-span-1">POS</div>
              <div className="col-span-4">Primary Definition</div>
            </div>

            {/* Rows */}
            <ul className="divide-y divide-white/8">
              {filteredEntries.map((entry) => {
                const isSelected = activeSlug === entry.slug;
                const primaryDef = entry.definitions[0];
                const extraCount = entry.definitions.length - 1;

                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => updateUrlSlug(entry.slug)}
                      className={`group grid w-full grid-cols-1 gap-3 px-5 py-4 text-left transition-colors md:grid-cols-12 md:items-center md:gap-4 md:px-6 ${
                        isSelected
                          ? "bg-gold/12"
                          : "hover:bg-white/[0.035]"
                      }`}
                    >
                      {/* Headword */}
                      <div className="flex items-center justify-between md:col-span-3 md:block">
                        <span className="font-display text-base font-semibold tracking-wide text-parchment group-hover:text-gold-soft transition-colors">
                          {entry.headword}
                        </span>
                        {/* Mobile POS badge */}
                        <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 font-mono text-[11px] text-gold-soft md:hidden">
                          {entry.pos}
                        </span>
                      </div>

                      {/* Mekhia Script Slot */}
                      <div className="text-gold/85 group-hover:text-gold md:col-span-2">
                        <MekhiaScript text={entry.headword} size="sm" />
                      </div>

                      {/* IPA */}
                      <div className="font-mono text-xs text-celestial-soft md:col-span-2 md:text-sm">
                        {entry.ipa}
                      </div>

                      {/* Desktop POS Badge */}
                      <div className="hidden md:col-span-1 md:block">
                        <span className="inline-block rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 font-mono text-[11px] text-gold-soft">
                          {entry.pos}
                        </span>
                      </div>

                      {/* Primary Definition */}
                      <div className="flex items-center justify-between gap-3 md:col-span-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-parchment-muted group-hover:text-parchment transition-colors">
                            {primaryDef?.text ?? "—"}
                          </p>
                          {extraCount > 0 && (
                            <span className="mt-0.5 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-celestial">
                              +{extraCount} more{" "}
                              {extraCount === 1 ? "sense" : "senses"}
                            </span>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-gold/40 transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Slide-Out Detail Drawer */}
      <LexiconDrawer
        entry={activeEntry}
        entryMap={entryMap}
        onClose={() => updateUrlSlug(null)}
        onSelectSlug={(slug) => updateUrlSlug(slug)}
      />
    </div>
  );
}
