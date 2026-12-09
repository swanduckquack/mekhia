"use client";

import React, { useMemo } from "react";

export type MekhiaSize = "sm" | "md" | "lg" | "hero";

interface MekhiaScriptProps {
  text: string;
  size?: MekhiaSize;
  className?: string;
  /**
   * When true, renders text directly using the CSS `--font-mekhia` @font-face
   * (for use once `public/fonts/Mekhia.woff2` is installed).
   * Defaults to false so the modular SVG geometric abugida preview renders cleanly.
   */
  useFontFace?: boolean;
}

const SIZE_CONFIG: Record<
  MekhiaSize,
  { glyphHeight: number; strokeWidth: number; gap: number; fontClass: string }
> = {
  sm: { glyphHeight: 22, strokeWidth: 1.75, gap: 6, fontClass: "text-lg" },
  md: { glyphHeight: 30, strokeWidth: 1.85, gap: 8, fontClass: "text-2xl" },
  lg: { glyphHeight: 46, strokeWidth: 2.0, gap: 12, fontClass: "text-4xl" },
  hero: { glyphHeight: 62, strokeWidth: 2.1, gap: 16, fontClass: "text-5xl md:text-6xl" },
};

/**
 * Modular SVG path primitives for Vreyan onset consonants in the geometric
 * Mekhia abugida preview (drawn on a 24x32 viewBox coordinate grid).
 */
const CONSONANT_GLYPHS: Record<string, string> = {
  a: "M 12 6 L 19 22 M 12 6 L 5 22 M 8 16 L 16 16",
  b: "M 7 6 L 7 24 M 7 6 L 17 11 L 7 16 L 18 21 L 7 24",
  d: "M 7 6 L 7 24 M 7 6 C 19 6 19 24 7 24",
  e: "M 17 7 L 7 7 L 7 23 L 17 23 M 7 15 L 15 15",
  f: "M 8 24 L 8 6 L 18 6 M 8 14 L 15 14 M 15 10 L 18 6",
  g: "M 17 9 C 11 4 5 10 6 17 C 7 24 17 24 18 16 L 12 16",
  h: "M 7 6 L 7 24 M 17 6 L 17 24 M 7 15 L 17 15",
  i: "M 12 6 L 12 24 M 8 6 L 16 6 M 9 24 L 15 24",
  j: "M 15 6 L 15 20 C 15 24 9 25 7 21 M 10 6 L 19 6",
  k: "M 7 6 L 7 24 M 18 6 L 8 15 L 18 24",
  kh: "M 6 6 L 6 24 M 17 6 L 7 15 L 17 24 M 12 6 L 19 12",
  l: "M 8 6 L 8 23 L 18 23 M 5 11 L 11 11",
  m: "M 5 24 L 5 7 L 12 16 L 19 7 L 19 24",
  n: "M 6 24 L 6 7 L 18 23 L 18 6",
  o: "M 12 6 L 19 15 L 12 24 L 5 15 Z",
  p: "M 7 24 L 7 6 L 16 6 C 19 6 19 15 16 15 L 7 15",
  r: "M 7 24 L 7 6 L 16 9 L 7 15 L 17 24",
  rr: "M 6 24 L 6 6 L 16 9 L 6 15 L 16 24 M 12 6 L 18 6",
  s: "M 17 8 L 8 8 L 6 14 L 18 17 L 16 23 L 7 23",
  sh: "M 6 8 L 12 16 L 18 8 M 12 16 L 12 24 M 7 24 L 17 24",
  t: "M 5 7 L 19 7 M 12 7 L 12 24",
  th: "M 5 8 L 19 8 M 12 8 L 12 24 M 8 16 L 16 16",
  u: "M 6 7 L 6 19 C 6 24 18 24 18 19 L 18 7",
  v: "M 5 7 L 12 24 L 19 7 M 9 7 L 15 7",
  w: "M 4 7 L 8 23 L 12 13 L 16 23 L 20 7",
  y: "M 6 7 L 12 15 L 18 7 M 12 15 L 12 24",
  z: "M 6 7 L 18 7 L 6 23 L 18 23 M 9 15 L 15 15",
};

/**
 * Vowel diacritic strokes placed in the upper/celestial band of each abugida cell.
 */
const VOWEL_MARKS: Record<string, string> = {
  a: "M 10 2.5 L 12 0.8 L 14 2.5 L 12 4.2 Z", // diamond zenith
  e: "M 8 2.5 L 16 2.5", // horizontal bar
  i: "M 12 0.5 L 12 4.5", // vertical spire
  o: "M 12 1 A 1.7 1.7 0 1 0 12 4.4 A 1.7 1.7 0 1 0 12 1", // ring
  u: "M 9 1.5 Q 12 4.8 15 1.5", // crescent cup
};

interface ParsedSyllable {
  raw: string;
  basePath: string;
  vowelPath: string | null;
  hasFeBas: boolean; // Cluster connector mark
  hasHolBas: boolean; // Terminal cadence mark
  isPrefix: boolean;
  isSuffix: boolean;
}

function parseSyllableToken(token: string): ParsedSyllable {
  const isPrefix = token.endsWith("-");
  const isSuffix = token.startsWith("-");
  const clean = token.replace(/^-+|-+$/g, "").toLowerCase();

  let onset = clean[0] ?? "a";
  let hasFeBas = false;

  // Detect digraph/cluster onsets that trigger the Mekhia Fe Bas connector
  const digraphs = ["kh", "rr", "th", "sh", "tr", "vr", "dr", "kr", "pr", "st"];
  for (const dg of digraphs) {
    if (clean.startsWith(dg)) {
      onset = CONSONANT_GLYPHS[dg] ? dg : dg[0];
      hasFeBas = true;
      break;
    }
  }

  // Detect vowel nucleus
  const vowelMatch = clean.match(/[aeiou]/);
  const vowelKey = vowelMatch ? vowelMatch[0] : null;

  // Detect coda consonant -> triggers Hol Bas terminal mark
  const lastChar = clean[clean.length - 1] ?? "";
  const hasHolBas =
    clean.length >= 2 &&
    !"aeiou".includes(lastChar) &&
    !isPrefix;

  const basePath =
    CONSONANT_GLYPHS[onset] ??
    CONSONANT_GLYPHS[clean[0] ?? "a"] ??
    CONSONANT_GLYPHS.a;

  return {
    raw: token,
    basePath,
    vowelPath: vowelKey ? VOWEL_MARKS[vowelKey] ?? null : null,
    hasFeBas,
    hasHolBas,
    isPrefix,
    isSuffix,
  };
}

export function MekhiaScript({
  text,
  size = "md",
  className = "",
  useFontFace = false,
}: MekhiaScriptProps) {
  const config = SIZE_CONFIG[size];

  const wordGroups = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return words.map((word) => {
      // Preserve leading/trailing hyphens for affixes (e.g., "I-", "-Eth")
      // Split internal hyphens into connected syllable units
      if (word.startsWith("-") || word.endsWith("-")) {
        return [parseSyllableToken(word)];
      }
      const parts = word.split("-").filter(Boolean);
      return parts.map(parseSyllableToken);
    });
  }, [text]);

  if (useFontFace) {
    return (
      <span
        className={`font-mekhia-face tracking-widest text-gold select-none ${config.fontClass} ${className}`}
        aria-label={`Mekhia script for ${text}`}
        title={`Mekhia script: ${text}`}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-wrap items-center align-middle select-none ${className}`}
      style={{ gap: `${config.gap}px` }}
      role="img"
      aria-label={`Mekhia abugida rendering of ${text}`}
      title={`Mekhia abugida: ${text}`}
    >
      {wordGroups.map((syllables, wordIdx) => (
        <span
          key={`${wordIdx}-${syllables.map((s) => s.raw).join("-")}`}
          className="inline-flex items-center"
        >
          {syllables.map((syl, sylIdx) => {
            const cellWidth = Math.round(config.glyphHeight * 0.78);
            return (
              <svg
                key={`${wordIdx}-${sylIdx}-${syl.raw}`}
                width={cellWidth}
                height={config.glyphHeight}
                viewBox="0 0 24 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="overflow-visible"
              >
                {/* Suffix leading connector dot */}
                {syl.isSuffix && (
                  <line
                    x1="-3"
                    y1="15"
                    x2="3"
                    y2="15"
                    stroke="currentColor"
                    strokeOpacity="0.55"
                    strokeWidth={config.strokeWidth}
                    strokeDasharray="2 2"
                  />
                )}

                {/* Celestial vowel diacritic */}
                {syl.vowelPath && (
                  <path
                    d={syl.vowelPath}
                    stroke="currentColor"
                    strokeWidth={config.strokeWidth * 0.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.9"
                  />
                )}

                {/* Primary consonant glyph */}
                <path
                  d={syl.basePath}
                  stroke="currentColor"
                  strokeWidth={config.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Fe Bas cluster connector (horizontal ligature bar + diamond node) */}
                {syl.hasFeBas && (
                  <g opacity="0.85">
                    <line
                      x1="4"
                      y1="27.5"
                      x2="20"
                      y2="27.5"
                      stroke="currentColor"
                      strokeWidth={config.strokeWidth * 0.8}
                      strokeLinecap="round"
                    />
                    <path
                      d="M 12 25.7 L 13.8 27.5 L 12 29.3 L 10.2 27.5 Z"
                      fill="currentColor"
                    />
                  </g>
                )}

                {/* Hol Bas terminal cadence mark */}
                {syl.hasHolBas && (
                  <path
                    d="M 21 20 L 21 26 L 18.5 28.5"
                    stroke="currentColor"
                    strokeWidth={config.strokeWidth * 0.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                  />
                )}

                {/* Prefix trailing connector */}
                {syl.isPrefix && (
                  <line
                    x1="21"
                    y1="15"
                    x2="27"
                    y2="15"
                    stroke="currentColor"
                    strokeOpacity="0.55"
                    strokeWidth={config.strokeWidth}
                    strokeDasharray="2 2"
                  />
                )}
              </svg>
            );
          })}
          {/* Subtle inter-word diamond divider */}
          {wordIdx < wordGroups.length - 1 && (
            <span
              className="mx-1 inline-block rotate-45 bg-current opacity-35"
              style={{
                width: size === "sm" ? 3 : size === "md" ? 4 : 5,
                height: size === "sm" ? 3 : size === "md" ? 4 : 5,
              }}
              aria-hidden="true"
            />
          )}
        </span>
      ))}
    </span>
  );
}
