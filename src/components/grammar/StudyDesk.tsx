"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Layers,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { AudioPronunciationButton } from "@/components/dictionary/AudioPronunciationButton";
import {
  BrassCornerBrackets,
  WaxSealMark,
} from "@/components/common/VintageCraft";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { formatPos } from "@/lib/i18n/ui";
import lexiconThData from "@/data/lexicon-th.json";
import {
  GRAMMAR_DRILLS,
  MEKHIA_GLYPH_DRILLS,
  SENTENCE_PUZZLES,
  type GrammarDrillTopic,
} from "@/data/studyLessons";
import type { LexiconDefinition, LexiconEntry } from "@/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
  literal?: string;
  etymology: string;
  exampleEn: string;
}

const lexiconTh = lexiconThData as Record<string, ThaiLexiconOverride>;
const STORAGE_KEY = "lausier-study-mastered-v1";

type StudyMode = "flashcards" | "mekhia" | "grammar" | "builder";
type DeckFilter =
  | "core"
  | "all"
  | "nouns"
  | "verbs"
  | "adjectives"
  | "pronouns"
  | "old-merr";
type CardFront = "both" | "mekhia" | "meaning";

interface StudyDeskProps {
  entries: LexiconEntry[];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getEntryMeaning(entry: LexiconEntry, locale: "en" | "th"): string {
  const th = lexiconTh[entry.slug];
  const defsTh = entry.definitions_th ?? th?.definitions ?? [];
  const active = locale === "th" && defsTh.length > 0 ? defsTh : entry.definitions;
  return active.map((d) => d.text).join("; ");
}

function getEntryLiteral(
  entry: LexiconEntry,
  locale: "en" | "th"
): string | null {
  const th = lexiconTh[entry.slug];
  return locale === "th"
    ? entry.literal_th ?? th?.literal ?? entry.literal ?? null
    : entry.literal ?? null;
}

function getEntryHeadword(entry: LexiconEntry, locale: "en" | "th"): string {
  return locale === "th" && entry.headword_th
    ? entry.headword_th
    : entry.headword;
}

export function StudyDesk({ entries }: StudyDeskProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const prefersReducedMotion = useReducedMotion();

  const [mode, setMode] = useState<StudyMode>("flashcards");

  // =========================================================================
  // 1. VOCABULARY FLASHCARDS STATE
  // =========================================================================
  const [deckFilter, setDeckFilter] = useState<DeckFilter>("core");
  const [cardFront, setCardFront] = useState<CardFront>("both");
  const [masteredSlugs, setMasteredSlugs] = useState<Set<string>>(new Set());
  const [deckQueue, setDeckQueue] = useState<LexiconEntry[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // Load persisted mastery from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setMasteredSlugs(new Set(parsed.filter((s) => typeof s === "string")));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistMastered = useCallback((next: Set<string>) => {
    setMasteredSlugs(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore storage errors
    }
  }, []);

  const filteredDeckPool = useMemo(() => {
    switch (deckFilter) {
      case "core":
        return entries.filter(
          (e) =>
            e.pos === "interj." ||
            e.pos === "pron." ||
            e.pos === "clf." ||
            e.pos === "hon." ||
            Boolean(e.literal) ||
            Boolean(e.example)
        );
      case "nouns":
        return entries.filter((e) => e.pos === "n.");
      case "verbs":
        return entries.filter((e) => e.pos === "v.");
      case "adjectives":
        return entries.filter((e) => e.pos === "adj.");
      case "pronouns":
        return entries.filter(
          (e) =>
            e.pos === "pron." ||
            e.pos === "dem.pron." ||
            e.pos === "interrog.pron." ||
            e.pos === "hon." ||
            e.pos === "clf."
        );
      case "old-merr":
        return entries.filter(
          (e) =>
            Boolean(e.origin) ||
            /x|rr|kh/i.test(e.headword)
        );
      case "all":
      default:
        return entries;
    }
  }, [entries, deckFilter]);

  // Build initial queue when deck filter changes (unmastered first)
  useEffect(() => {
    const unmastered = filteredDeckPool.filter((e) => !masteredSlugs.has(e.slug));
    const mastered = filteredDeckPool.filter((e) => masteredSlugs.has(e.slug));
    const nextQueue = [...shuffleArray(unmastered), ...shuffleArray(mastered)];
    setDeckQueue(nextQueue);
    setCardIndex(0);
    setIsFlipped(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckFilter, entries]);

  const currentCard = deckQueue[cardIndex] ?? null;

  const masteredInDeckCount = useMemo(
    () => filteredDeckPool.filter((e) => masteredSlugs.has(e.slug)).length,
    [filteredDeckPool, masteredSlugs]
  );

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleGradeCard = useCallback(
    (known: boolean) => {
      if (!currentCard) return;
      setSessionReviewed((r) => r + 1);

      if (known) {
        const nextMastered = new Set(masteredSlugs);
        nextMastered.add(currentCard.slug);
        persistMastered(nextMastered);
        setSessionStreak((s) => s + 1);
        setIsFlipped(false);
        setCardIndex((idx) => (idx + 1 < deckQueue.length ? idx + 1 : 0));
      } else {
        setSessionStreak(0);
        setIsFlipped(false);
        // Re-insert card 3 positions ahead so the user sees it again soon
        setDeckQueue((prev) => {
          const next = [...prev];
          const insertAt = Math.min(cardIndex + 4, next.length);
          next.splice(insertAt, 0, currentCard);
          return next;
        });
        setCardIndex((idx) => idx + 1);
      }
    },
    [currentCard, masteredSlugs, persistMastered, deckQueue.length, cardIndex]
  );

  const handleShuffleDeck = () => {
    setDeckQueue(shuffleArray(filteredDeckPool));
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleResetMastery = () => {
    persistMastered(new Set());
    setSessionStreak(0);
    setSessionReviewed(0);
    setDeckQueue(shuffleArray(filteredDeckPool));
    setCardIndex(0);
    setIsFlipped(false);
  };

  // Spacebar flips card when in flashcards mode
  useEffect(() => {
    if (mode !== "flashcards") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, handleFlip]);

  // =========================================================================
  // 2. MEKHIA SCRIPT DRILL STATE
  // =========================================================================
  const [mekhiaPoolMode, setMekhiaPoolMode] = useState<"syllables" | "words">(
    "syllables"
  );
  const [mekhiaRound, setMekhiaRound] = useState(0);
  const [mekhiaSelected, setMekhiaSelected] = useState<number | null>(null);
  const [mekhiaStreak, setMekhiaStreak] = useState(0);

  const mekhiaQuestion = useMemo(() => {
    if (mekhiaPoolMode === "syllables") {
      const shuffled = shuffleArray(MEKHIA_GLYPH_DRILLS);
      const target = shuffled[0];
      const distractors = shuffled.slice(1, 4);
      const options = shuffleArray([target, ...distractors]);
      return {
        vreyan: target.vreyan,
        ipa: target.ipa,
        correctId: target.id,
        options: options.map((o) => ({
          id: o.id,
          label: isTh ? o.labelTh : o.labelEn,
          sub: o.ipa,
        })),
      };
    }

    const shortWords = entries.filter(
      (e) =>
        !e.headword.startsWith("-") &&
        !e.headword.endsWith("-") &&
        e.headword.length <= 14
    );
    const pool = shortWords.length >= 4 ? shortWords : entries;
    const shuffled = shuffleArray(pool);
    const target = shuffled[0];
    const distractors = shuffled.slice(1, 4);
    const options = shuffleArray([target, ...distractors]);
    return {
      vreyan: target.headword,
      ipa: target.ipa,
      correctId: target.slug,
      meaning: getEntryMeaning(target, locale),
      options: options.map((o) => ({
        id: o.slug,
        label: getEntryHeadword(o, locale),
        sub: o.ipa,
      })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mekhiaPoolMode, mekhiaRound, entries, locale, isTh]);

  const handleMekhiaAnswer = (idx: number) => {
    if (mekhiaSelected !== null) return;
    setMekhiaSelected(idx);
    const isCorrect =
      mekhiaQuestion.options[idx]?.id === mekhiaQuestion.correctId;
    setMekhiaStreak((s) => (isCorrect ? s + 1 : 0));
  };

  const handleNextMekhia = () => {
    setMekhiaSelected(null);
    setMekhiaRound((r) => r + 1);
  };

  // =========================================================================
  // 3. GRAMMAR QUICK-DRILLS STATE
  // =========================================================================
  const [drillTopic, setDrillTopic] = useState<"all" | GrammarDrillTopic>("all");
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillSelected, setDrillSelected] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });

  const activeDrills = useMemo(
    () =>
      drillTopic === "all"
        ? GRAMMAR_DRILLS
        : GRAMMAR_DRILLS.filter((q) => q.topic === drillTopic),
    [drillTopic]
  );

  const currentDrill = activeDrills[drillIdx % activeDrills.length];

  const handleDrillTopicChange = (next: "all" | GrammarDrillTopic) => {
    setDrillTopic(next);
    setDrillIdx(0);
    setDrillSelected(null);
  };

  const handleDrillAnswer = (optIdx: number) => {
    if (drillSelected !== null || !currentDrill) return;
    setDrillSelected(optIdx);
    const isCorrect = optIdx === currentDrill.correctIndex;
    setDrillScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNextDrill = () => {
    setDrillSelected(null);
    setDrillIdx((prev) => (prev + 1) % activeDrills.length);
  };

  // =========================================================================
  // 4. SENTENCE BUILDER STATE
  // =========================================================================
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const currentPuzzle = SENTENCE_PUZZLES[puzzleIdx % SENTENCE_PUZZLES.length];

  const [tileBank, setTileBank] = useState<{ id: number; text: string }[]>([]);
  const [placedTiles, setPlacedTiles] = useState<{ id: number; text: string }[]>(
    []
  );
  const [builderChecked, setBuilderChecked] = useState<
    "idle" | "correct" | "wrong"
  >("idle");

  useEffect(() => {
    const indexed = currentPuzzle.tiles.map((text, idx) => ({ id: idx, text }));
    setTileBank(shuffleArray(indexed));
    setPlacedTiles([]);
    setBuilderChecked("idle");
  }, [currentPuzzle]);

  const handlePlaceTile = (tile: { id: number; text: string }) => {
    if (builderChecked === "correct") return;
    setTileBank((prev) => prev.filter((t) => t.id !== tile.id));
    setPlacedTiles((prev) => [...prev, tile]);
    setBuilderChecked("idle");
  };

  const handleRemoveTile = (tile: { id: number; text: string }) => {
    if (builderChecked === "correct") return;
    setPlacedTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setTileBank((prev) => [...prev, tile]);
    setBuilderChecked("idle");
  };

  const handleCheckSentence = () => {
    const built = placedTiles.map((t) => t.text).join(" ");
    const expected = currentPuzzle.tiles.join(" ");
    setBuilderChecked(built === expected ? "correct" : "wrong");
  };

  const handleClearBuilder = () => {
    const indexed = currentPuzzle.tiles.map((text, idx) => ({ id: idx, text }));
    setTileBank(shuffleArray(indexed));
    setPlacedTiles([]);
    setBuilderChecked("idle");
  };

  const handleNextPuzzle = () => {
    setPuzzleIdx((prev) => (prev + 1) % SENTENCE_PUZZLES.length);
  };

  const modeTabs: {
    id: StudyMode;
    num: string;
    en: string;
    th: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "flashcards",
      num: "01",
      en: "Flashcards",
      th: "บัตรคำ",
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      id: "mekhia",
      num: "02",
      en: "Mekhia Drill",
      th: "ฝึกอ่านเมเคีย",
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    {
      id: "grammar",
      num: "03",
      en: "Grammar Drills",
      th: "แบบฝึกไวยากรณ์",
      icon: <Check className="h-3.5 w-3.5" />,
    },
    {
      id: "builder",
      num: "04",
      en: "Sentence Builder",
      th: "ต่อประโยค",
      icon: <Puzzle className="h-3.5 w-3.5" />,
    },
  ];

  const deckFilters: { id: DeckFilter; en: string; th: string }[] = [
    { id: "core", en: "Core & Greetings", th: "คำพื้นฐาน" },
    { id: "all", en: "All Words", th: "ทั้งหมด" },
    { id: "nouns", en: "Nouns", th: "นาม" },
    { id: "verbs", en: "Verbs", th: "กริยา" },
    { id: "adjectives", en: "Adjectives", th: "คุณศัพท์" },
    { id: "pronouns", en: "Pronouns & Titles", th: "สรรพนาม/คำยกย่อง" },
    { id: "old-merr", en: "Old Merr", th: "เสียงเมอร์โบราณ" },
  ];

  return (
    <div className="mt-6 sm:mt-8 space-y-6">
      {/* Study Mode Selector Strip */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:grid sm:grid-cols-4 border border-ink/25 bg-paper divide-x divide-ink/15">
        {modeTabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`shrink-0 flex items-center justify-center gap-2 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                active
                  ? "bg-forest text-bone"
                  : "text-ink-soft hover:bg-bone hover:text-ink"
              }`}
            >
              <span className={active ? "text-vermilion" : "text-ink-muted"}>
                {tab.num}
              </span>
              {tab.icon}
              <span>{isTh ? tab.th : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* MODE 01: VOCABULARY FLASHCARDS                                    */}
      {/* ================================================================= */}
      {mode === "flashcards" && (
        <section className="space-y-5">
          {/* Deck Filter & Front Face Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border border-ink/20 bg-paper/60 p-3 sm:p-4">
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
              {deckFilters.map((f) => {
                const active = deckFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDeckFilter(f.id)}
                    className={`shrink-0 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? "border-forest bg-forest text-bone"
                        : "border-ink/20 bg-bone text-ink-soft hover:border-ink"
                    }`}
                  >
                    {isTh ? f.th : f.en}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex border border-ink/20 bg-bone font-mono text-[10px] uppercase tracking-[0.12em]">
                {(
                  [
                    { id: "both", en: "Script+Word", th: "อักษร+คำ" },
                    { id: "mekhia", en: "Mekhia Only", th: "เมเคียล้วน" },
                    { id: "meaning", en: "Meaning", th: "ความหมาย" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setCardFront(opt.id);
                      setIsFlipped(false);
                    }}
                    className={`px-2.5 py-1.5 transition-colors cursor-pointer ${
                      cardFront === opt.id
                        ? "bg-vermilion text-bone"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {isTh ? opt.th : opt.en}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleShuffleDeck}
                title={isTh ? "สลับไพ่" : "Shuffle deck"}
                className="border border-ink/20 bg-bone p-1.5 text-ink hover:bg-ink hover:text-bone transition-colors cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Progress & Streak Ledger */}
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            <div className="flex items-center gap-4">
              <span>
                {isTh ? "จำได้แล้ว" : "MASTERED"}{" "}
                <strong className="text-ink">
                  {masteredInDeckCount} / {filteredDeckPool.length}
                </strong>
              </span>
              <span>
                {isTh ? "ต่อเนื่อง" : "STREAK"}{" "}
                <strong className="text-vermilion">{sessionStreak}</strong>
              </span>
              {sessionReviewed > 0 && (
                <span className="hidden sm:inline">
                  {isTh ? "ทบทวนรอบนี้" : "REVIEWED"}{" "}
                  <strong className="text-ink">{sessionReviewed}</strong>
                </span>
              )}
            </div>
            {masteredSlugs.size > 0 && (
              <button
                type="button"
                onClick={handleResetMastery}
                className="inline-flex items-center gap-1 text-[10px] text-vermilion hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {isTh ? "ล้างความคืบหน้า" : "Reset Mastery"}
              </button>
            )}
          </div>

          {/* Hairline Progress Bar */}
          <div className="h-1 w-full bg-paper overflow-hidden">
            <div
              className="h-full bg-forest transition-all duration-300"
              style={{
                width: `${
                  filteredDeckPool.length > 0
                    ? Math.round(
                        (masteredInDeckCount / filteredDeckPool.length) * 100
                      )
                    : 0
                }%`,
              }}
            />
          </div>

          {/* Tactile 3D-Flip Archival Index Card */}
          {currentCard ? (
            <div className="mx-auto max-w-2xl">
              <div
                onClick={handleFlip}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleFlip();
                  }
                }}
                aria-label="Flip flashcard"
                className="relative cursor-pointer select-none"
                style={{ perspective: "1200px" }}
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.05 }
                      : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative grid w-full"
                >
                  {/* FRONT FACE */}
                  <div
                    style={{ backfaceVisibility: "hidden" }}
                    className="col-start-1 row-start-1 relative flex min-h-[300px] sm:min-h-[340px] flex-col justify-between border border-ink/30 bg-bone p-6 sm:p-8 shadow-sm"
                  >
                    <BrassCornerBrackets size="sm" />
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                      <span>
                        {isTh ? "ด้านหน้า" : "FRONT"} · {cardIndex + 1} /{" "}
                        {deckQueue.length}
                      </span>
                      <span className="border border-ink/20 bg-paper px-2 py-0.5 text-ink">
                        {formatPos(currentCard.pos, locale)}
                      </span>
                    </div>

                    <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
                      {cardFront === "meaning" ? (
                        <>
                          <p className="font-editorial text-2xl sm:text-3xl font-bold text-ink leading-snug">
                            {getEntryMeaning(currentCard, locale)}
                          </p>
                          {getEntryLiteral(currentCard, locale) && (
                            <p className="mt-2 text-xs italic text-brass">
                              {isTh ? "ตรงตัว:" : "lit."}{" "}
                              &ldquo;{getEntryLiteral(currentCard, locale)}&rdquo;
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="text-ink">
                            <MekhiaScript
                              text={currentCard.headword}
                              ipa={currentCard.ipa}
                              size="lg"
                            />
                          </div>
                          {cardFront === "both" && (
                            <>
                              <p className="font-editorial mt-4 text-3xl sm:text-4xl font-bold text-ink">
                                {getEntryHeadword(currentCard, locale)}
                              </p>
                              <p className="font-ipa mt-1 text-sm text-brass">
                                {currentCard.ipa}
                              </p>
                            </>
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-ink/12 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      <span>
                        {masteredSlugs.has(currentCard.slug)
                          ? isTh
                            ? "จำได้แล้ว"
                            : "KNOWN"
                          : isTh
                          ? "กำลังฝึก"
                          : "STUDYING"}
                      </span>
                      <span>
                        {isTh ? "แตะเพื่อพลิกบัตร" : "TAP OR SPACE TO FLIP"}
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                    className="col-start-1 row-start-1 relative flex min-h-[300px] sm:min-h-[340px] flex-col justify-between border border-ink/35 bg-forest-deep p-6 sm:p-8 text-bone shadow-sm"
                  >
                    <BrassCornerBrackets size="sm" />
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-bone/65">
                      <span>{isTh ? "คำเฉลย" : "ANSWER"}</span>
                      <WaxSealMark size="sm" className="opacity-90" />
                    </div>

                    <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
                      <div className="text-bone">
                        <MekhiaScript
                          text={currentCard.headword}
                          ipa={currentCard.ipa}
                          size="md"
                        />
                      </div>
                      <p className="font-editorial mt-2 text-2xl sm:text-3xl font-bold text-bone">
                        {getEntryHeadword(currentCard, locale)}
                      </p>
                      <p className="font-ipa text-xs text-brass-soft mt-0.5">
                        {currentCard.ipa} · {formatPos(currentCard.pos, locale)}
                      </p>
                      <div className="mt-3">
                        <AudioPronunciationButton
                          audioUrl={currentCard.audio_url}
                          headword={currentCard.headword}
                          ipa={currentCard.ipa}
                          ttsText={currentCard.tts_text}
                          variant="dark"
                        />
                      </div>

                      <div className="mt-4 w-full border-t border-bone/15 pt-4">
                        <p className="text-base sm:text-lg font-medium text-bone">
                          {getEntryMeaning(currentCard, locale)}
                        </p>
                        {getEntryLiteral(currentCard, locale) && (
                          <p className="mt-1 text-xs italic text-brass-soft">
                            {isTh ? "ตรงตัว:" : "lit."}{" "}
                            &ldquo;{getEntryLiteral(currentCard, locale)}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="h-2" />
                  </div>
                </motion.div>
              </div>

              {/* Self-Grade Action Bar */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleGradeCard(false)}
                  className="flex min-h-[46px] items-center justify-center gap-2 border border-ink/30 bg-paper px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-vermilion hover:bg-vermilion hover:text-bone cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{isTh ? "ทบทวนอีกที" : "Review Again"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGradeCard(true)}
                  className="flex min-h-[46px] items-center justify-center gap-2 bg-forest px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-bone transition-colors hover:bg-forest-deep cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>{isTh ? "จำได้แล้ว" : "Known"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-ink/20 bg-paper/50 p-10 text-center text-sm text-ink-muted">
              {isTh ? "ไม่มีคำศัพท์ในชุดนี้" : "No cards in this deck."}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* MODE 02: MEKHIA SCRIPT DRILL                                      */}
      {/* ================================================================= */}
      {mode === "mekhia" && (
        <section className="mx-auto max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 bg-paper/60 p-3">
            <div className="inline-flex border border-ink/25 bg-bone font-mono text-[11px] uppercase tracking-[0.14em]">
              <button
                type="button"
                onClick={() => {
                  setMekhiaPoolMode("syllables");
                  setMekhiaSelected(null);
                  setMekhiaRound((r) => r + 1);
                }}
                className={`px-3 py-1.5 transition-colors cursor-pointer ${
                  mekhiaPoolMode === "syllables"
                    ? "bg-forest text-bone"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {isTh ? "พยางค์พื้นฐาน" : "Syllables"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMekhiaPoolMode("words");
                  setMekhiaSelected(null);
                  setMekhiaRound((r) => r + 1);
                }}
                className={`border-l border-ink/20 px-3 py-1.5 transition-colors cursor-pointer ${
                  mekhiaPoolMode === "words"
                    ? "bg-forest text-bone"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {isTh ? "คำศัพท์จริง" : "Live Words"}
              </button>
            </div>

            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {isTh ? "ถูกต่อเนื่อง" : "STREAK"}{" "}
              <strong className="text-vermilion">{mekhiaStreak}</strong>
            </span>
          </div>

          {/* Mekhia Specimen Prompt Plate */}
          <div className="relative border border-ink/30 bg-forest-deep px-6 py-9 sm:px-8 sm:py-10 text-center text-bone">
            <BrassCornerBrackets size="sm" />
            <div className="flex justify-center overflow-x-auto no-scrollbar py-4 text-bone">
              <MekhiaScript
                text={mekhiaQuestion.vreyan}
                ipa={mekhiaQuestion.ipa}
                size={mekhiaPoolMode === "words" ? "lg" : "hero"}
              />
            </div>
            {mekhiaSelected !== null && mekhiaQuestion.meaning && (
              <p className="mt-2 text-sm text-brass-soft">
                {mekhiaQuestion.meaning}
              </p>
            )}
          </div>

          {/* 4 Multiple-Choice Options */}
          <div className="grid grid-cols-2 gap-3">
            {mekhiaQuestion.options.map((opt, idx) => {
              const isChosen = mekhiaSelected === idx;
              const isCorrect = opt.id === mekhiaQuestion.correctId;
              const revealed = mekhiaSelected !== null;

              let btnStyle =
                "border-ink/25 bg-bone text-ink hover:border-forest hover:bg-paper";
              if (revealed) {
                if (isCorrect) {
                  btnStyle = "border-forest bg-forest text-bone";
                } else if (isChosen && !isCorrect) {
                  btnStyle = "border-vermilion bg-vermilion text-bone";
                } else {
                  btnStyle = "border-ink/15 bg-paper/40 text-ink-muted";
                }
              }

              return (
                <button
                  key={`${opt.id}-${idx}`}
                  type="button"
                  onClick={() => handleMekhiaAnswer(idx)}
                  disabled={revealed}
                  className={`flex min-h-[64px] flex-col items-center justify-center border p-3.5 text-center transition-colors cursor-pointer ${btnStyle}`}
                >
                  <span className="font-editorial text-xl font-bold">
                    {opt.label}
                  </span>
                  <span className="font-ipa text-xs opacity-75 mt-0.5">
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {mekhiaSelected !== null && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextMekhia}
                className="bg-ink px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-bone hover:bg-vermilion transition-colors cursor-pointer"
              >
                {isTh ? "ข้อถัดไป →" : "Next Glyph →"}
              </button>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* MODE 03: GRAMMAR QUICK-DRILLS                                     */}
      {/* ================================================================= */}
      {mode === "grammar" && currentDrill && (
        <section className="mx-auto max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 bg-paper/60 p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", en: "All", th: "ทั้งหมด" },
                  { id: "pronouns", en: "Pronouns", th: "สรรพนาม" },
                  { id: "tenses", en: "Tenses & Voice", th: "กาลและวาจก" },
                  { id: "classifiers", en: "Classifiers", th: "ลักษณนาม" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleDrillTopicChange(t.id)}
                  className={`border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    drillTopic === t.id
                      ? "border-forest bg-forest text-bone"
                      : "border-ink/20 bg-bone text-ink-soft hover:border-ink"
                  }`}
                >
                  {isTh ? t.th : t.en}
                </button>
              ))}
            </div>

            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              {drillScore.correct} / {drillScore.total}
            </span>
          </div>

          {/* Question Plate */}
          <div className="relative border border-ink/25 bg-bone p-6 sm:p-7">
            <BrassCornerBrackets size="sm" />
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion">
              {drillIdx + 1} / {activeDrills.length}
            </p>
            <h3 className="font-editorial mt-2 text-xl sm:text-2xl font-bold text-ink leading-snug">
              {isTh ? currentDrill.promptTh : currentDrill.promptEn}
            </h3>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentDrill.options.map((opt, idx) => {
                const revealed = drillSelected !== null;
                const isCorrect = idx === currentDrill.correctIndex;
                const isChosen = idx === drillSelected;

                let cls =
                  "border-ink/20 bg-paper/45 text-ink hover:border-forest hover:bg-paper";
                if (revealed) {
                  if (isCorrect) cls = "border-forest bg-forest text-bone";
                  else if (isChosen)
                    cls = "border-vermilion bg-vermilion text-bone";
                  else cls = "border-ink/12 bg-bone text-ink-muted";
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleDrillAnswer(idx)}
                    className={`flex min-h-[54px] items-center justify-between border px-4 py-3 text-left transition-colors cursor-pointer ${cls}`}
                  >
                    <span className="font-editorial text-lg font-bold">
                      {opt.label}
                    </span>
                    {opt.ipa && (
                      <span className="font-ipa text-xs opacity-75">
                        {opt.ipa}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {drillSelected !== null && (
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-ink/15 pt-4">
                <p className="text-sm text-ink-soft">
                  {isTh
                    ? currentDrill.explanationTh
                    : currentDrill.explanationEn}
                </p>
                <button
                  type="button"
                  onClick={handleNextDrill}
                  className="shrink-0 bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-bone hover:bg-vermilion transition-colors cursor-pointer"
                >
                  {isTh ? "ข้อถัดไป →" : "Next →"}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MODE 04: SENTENCE BUILDER                                         */}
      {/* ================================================================= */}
      {mode === "builder" && currentPuzzle && (
        <section className="mx-auto max-w-2xl space-y-5">
          <div className="relative border border-ink/25 bg-bone p-6 sm:p-7">
            <BrassCornerBrackets size="sm" />
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="text-vermilion">
                {isTh ? currentPuzzle.categoryTh : currentPuzzle.categoryEn}
              </span>
              <span className="text-ink-muted">
                {puzzleIdx + 1} / {SENTENCE_PUZZLES.length}
              </span>
            </div>

            <h3 className="font-editorial mt-2 text-2xl sm:text-3xl font-bold text-ink">
              &ldquo;{isTh ? currentPuzzle.meaningTh : currentPuzzle.meaningEn}
              &rdquo;
            </h3>

            {/* Live Mekhia Preview of Assembled Tiles */}
            <div className="mt-4 min-h-[72px] border border-ink/20 bg-forest-deep px-4 py-3 flex items-center justify-center text-bone">
              {placedTiles.length > 0 ? (
                <MekhiaScript
                  text={placedTiles.map((t) => t.text).join(" ")}
                  ipa={
                    builderChecked === "correct" ? currentPuzzle.ipa : undefined
                  }
                  size="md"
                />
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/45">
                  {isTh ? "แตะคำด้านล่างเพื่อเรียงประโยค" : "TAP TILES BELOW"}
                </span>
              )}
            </div>

            {/* Answer Tray */}
            <div
              className={`mt-4 min-h-[60px] border p-3 flex flex-wrap items-center gap-2 transition-colors ${
                builderChecked === "correct"
                  ? "border-forest bg-forest/10"
                  : builderChecked === "wrong"
                  ? "border-vermilion bg-vermilion/10"
                  : "border-ink/20 bg-paper/45"
              }`}
            >
              {placedTiles.map((tile) => (
                <button
                  key={`placed-${tile.id}`}
                  type="button"
                  onClick={() => handleRemoveTile(tile)}
                  className="inline-flex items-center gap-1.5 border border-ink bg-bone px-3 py-1.5 font-editorial text-lg font-bold text-ink hover:border-vermilion cursor-pointer"
                >
                  <span>{tile.text}</span>
                  {builderChecked !== "correct" && (
                    <X className="h-3 w-3 text-ink-muted" />
                  )}
                </button>
              ))}
            </div>

            {/* Scrambled Tile Bank */}
            <div className="mt-4 flex flex-wrap gap-2">
              {tileBank.map((tile) => (
                <button
                  key={`bank-${tile.id}`}
                  type="button"
                  onClick={() => handlePlaceTile(tile)}
                  className="border border-ink/30 bg-paper px-3.5 py-2 font-editorial text-lg font-bold text-ink transition-colors hover:border-forest hover:bg-forest hover:text-bone cursor-pointer"
                >
                  {tile.text}
                </button>
              ))}
            </div>

            {/* Check / Result Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
              {builderChecked === "correct" ? (
                <div className="flex-1 space-y-1">
                  <p className="font-mono text-[11px] tracking-wide text-brass">
                    {currentPuzzle.gloss.join(" · ")}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {isTh ? currentPuzzle.noteTh : currentPuzzle.noteEn}
                  </p>
                </div>
              ) : builderChecked === "wrong" ? (
                <p className="font-mono text-xs text-vermilion">
                  {isTh ? "ลำดับยังไม่ถูกต้อง ลองสลับใหม่" : "Not quite — try reordering."}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleClearBuilder}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  {isTh ? "ล้าง" : "Reset"}
                </button>
              )}

              {builderChecked === "correct" ? (
                <button
                  type="button"
                  onClick={handleNextPuzzle}
                  className="bg-forest px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-bone hover:bg-vermilion transition-colors cursor-pointer"
                >
                  {isTh ? "ประโยคถัดไป →" : "Next Sentence →"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={placedTiles.length !== currentPuzzle.tiles.length}
                  onClick={handleCheckSentence}
                  className="bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-bone transition-colors hover:bg-forest disabled:opacity-35 cursor-pointer"
                >
                  {isTh ? "ตรวจคำตอบ" : "Check"}
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
