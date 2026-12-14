/**
 * Bold Geometric Sans Mekhia Glyph Set (Prompt / IBM Plex Sans Thai aesthetic)
 * Engineered for bold ~9.2-unit uniform strokes with sharp flat-cut terminals,
 * open inner counters, and crisp modern geometry on a 150-unit em-box (x-height 38..92).
 */

export interface ModernGlyph {
  width: number;
  path: string;
  dots?: { cx: number; cy: number; r: number }[];
}

export interface ModernVowelGlyph {
  position: "above" | "below" | "right";
  extraWidth: number;
  path: string;
  dots?: { cx: number; cy: number; r: number }[];
}

export const MODERN_EMPTY_VOWEL: ModernGlyph = {
  width: 72,
  path: "M 6 42 H 38 M 38 42 A 23 23 0 1 1 37.9 42 Z",
};

export const MODERN_CONSONANTS: Record<string, ModernGlyph> = {
  // Row 1
  g: {
    width: 86,
    path: "M 10 74 C 10 42 36 42 44 66 C 52 90 76 90 76 58 C 76 44 64 42 58 54",
  },
  kh: {
    width: 92,
    path: "M 10 74 C 10 42 36 42 44 66 C 52 90 72 86 72 52 C 72 28 78 16 88 18",
  },
  k: {
    width: 88,
    path: "M 10 74 C 10 42 36 42 44 66 C 52 90 78 86 78 56 C 78 40 54 40 46 64",
  },
  b: {
    width: 76,
    path: "M 10 56 C 10 40 26 40 32 56 C 38 72 54 72 62 56 L 66 40 V 114 C 66 136 30 138 20 122",
  },
  p: {
    width: 76,
    path: "M 10 56 C 10 40 26 40 32 56 C 38 72 54 72 62 56 L 66 40 V 136",
  },

  // Row 2
  d: {
    width: 96,
    path: "M 10 74 C 14 90 38 90 46 60 C 48 88 72 90 86 40",
  },
  t: {
    width: 92,
    path: "M 10 74 C 14 90 38 90 46 60 C 48 88 72 90 82 42 H 68",
  },
  th: {
    width: 100,
    path: "M 10 74 C 14 90 38 90 46 60 C 48 88 76 90 76 56 C 76 28 86 18 96 20",
  },
  f: {
    width: 88,
    path: "M 80 42 C 58 68 36 90 20 86 C 8 82 8 48 22 44 C 38 40 58 66 80 88",
  },
  v: {
    width: 88,
    path: "M 8 42 C 30 68 52 90 68 86 C 80 82 80 48 66 44 C 50 40 30 66 8 88",
  },

  // Row 3
  m: {
    width: 68,
    path: "M 56 42 C 20 42 12 52 12 66 C 12 80 24 84 56 80 M 56 42 V 136 M 34 44 V 80",
  },
  n: {
    width: 68,
    path: "M 56 42 C 22 42 14 54 14 68 C 14 82 26 84 56 82 M 56 42 V 136 M 10 82 H 40",
  },
  s: {
    width: 68,
    path: "M 14 68 V 56 C 14 40 56 40 56 56 V 136",
  },
  sh: {
    width: 84,
    path: "M 14 68 V 56 C 14 40 56 40 56 56 V 134 L 76 112",
  },
  z: {
    width: 68,
    path: "M 14 68 V 56 C 14 40 56 40 56 56 V 130 H 14",
  },

  // Row 4
  h: {
    width: 78,
    path: "M 14 92 C 26 68 52 44 52 24 C 52 6 24 6 24 24 C 24 44 50 68 66 92 M 46 66 H 68",
  },
  j: {
    width: 70,
    path: "M 18 60 C 18 40 56 40 56 58 C 56 76 16 78 16 104 C 16 128 48 134 60 120",
  },
  l: {
    width: 44,
    path: "M 16 92 V 12 L 36 32",
  },
  rr: {
    width: 68,
    path: "M 8 42 H 56 V 136 M 18 42 C 14 64 24 84 56 84",
  },
  r: {
    width: 84,
    path: "M 8 42 H 56 V 134 L 76 112 M 18 42 C 14 64 24 84 56 84",
  },

  // Row 5
  w: {
    width: 72,
    path: "M 14 66 H 58 M 58 10 V 86 C 58 106 16 106 16 84 C 16 70 32 66 58 66",
  },
  y: {
    width: 98,
    path: "M 10 42 H 88 M 32 42 V 76 C 32 90 12 90 12 76 M 66 42 V 76 C 66 90 86 90 86 76",
  },
  ng: {
    width: 70,
    path: "M 56 52 C 44 36 14 42 14 66 C 14 88 44 92 56 76 V 118 C 56 138 24 140 14 126",
  },
  x: {
    width: 74,
    path: "M 10 42 H 62 V 136 M 30 42 L 10 82 M 48 42 L 28 82",
  },
};

export const MODERN_VOWELS: Record<string, ModernVowelGlyph> = {
  // Short (lawh)
  ey: {
    position: "right",
    extraWidth: 26,
    path: "",
    dots: [
      { cx: 14, cy: 52, r: 5.2 },
      { cx: 14, cy: 78, r: 5.2 },
    ],
  },
  a: {
    position: "right",
    extraWidth: 26,
    path: "M 14 40 V 90",
  },
  e: {
    position: "above",
    extraWidth: 0,
    path: "M -6 26 C 6 24 10 12 0 6",
  },
  i: {
    position: "above",
    extraWidth: 0,
    path: "M -15 26 C -5 24 -2 12 -10 6 M 6 26 C 16 24 19 12 11 6",
  },
  o: {
    position: "below",
    extraWidth: 0,
    path: "M 0 104 A 8.5 8.5 0 1 1 -0.1 104 Z",
  },
  u: {
    position: "below",
    extraWidth: 0,
    path: "M -4 104 C 12 102 12 122 -8 122",
  },
  aw: {
    position: "below",
    extraWidth: 0,
    path: "M 8 104 L -6 122",
  },

  // Long (im)
  "ey:": {
    position: "right",
    extraWidth: 30,
    path: "M 4 92 H 24",
    dots: [
      { cx: 14, cy: 50, r: 5.0 },
      { cx: 14, cy: 72, r: 5.0 },
    ],
  },
  "a:": {
    position: "right",
    extraWidth: 36,
    path: "M 14 40 V 90 H 32",
  },
  "e:": {
    position: "above",
    extraWidth: 0,
    path: "M -18 28 H 18 M -6 19 C 6 17 10 7 0 2",
  },
  "i:": {
    position: "above",
    extraWidth: 0,
    path: "M -20 28 H 20 M -15 19 C -5 17 -2 7 -10 2 M 6 19 C 16 17 19 7 11 2",
  },
  "o:": {
    position: "below",
    extraWidth: 0,
    path: "M 0 102 A 8 8 0 1 1 -0.1 102 Z M -18 126 H 18",
  },
  "u:": {
    position: "below",
    extraWidth: 0,
    path: "M -4 102 C 12 100 12 118 -8 118 M -18 128 H 18",
  },
  "aw:": {
    position: "below",
    extraWidth: 0,
    path: "M 8 102 L -6 116 M -18 126 H 18",
  },
};

export const MODERN_SYMBOLS: Record<string, ModernGlyph> = {
  "0": {
    width: 68,
    path: "M 34 42 A 23 23 0 1 1 33.9 42 Z",
    dots: [{ cx: 34, cy: 65, r: 5.2 }],
  },
  "1": {
    width: 62,
    path: "M 18 28 V 44 C 50 44 52 90 16 90",
  },
  "2": {
    width: 62,
    path: "M 18 28 V 114 M 18 44 C 50 44 50 84 18 84",
  },
  "3": {
    width: 62,
    path: "M 18 28 V 114 M 18 44 C 50 44 50 84 18 84",
    dots: [{ cx: 31, cy: 64, r: 5 }],
  },
  "4": {
    width: 62,
    path: "M 44 28 V 114 M 44 44 C 12 44 12 84 44 84",
    dots: [{ cx: 31, cy: 64, r: 5 }],
  },
  "5": {
    width: 78,
    path: "M 8 90 H 26 C 26 46 64 42 64 72 C 64 86 54 92 44 88",
  },
  "6": {
    width: 82,
    path: "M 8 90 H 26 C 26 46 64 42 64 72 C 64 86 54 92 44 88",
    dots: [{ cx: 68, cy: 90, r: 5 }],
  },
  "7": {
    width: 72,
    path: "M 10 54 C 14 92 58 92 62 54",
    dots: [{ cx: 36, cy: 52, r: 5.2 }],
  },
  "8": {
    width: 72,
    path: "M 10 48 C 14 86 58 86 62 48",
    dots: [{ cx: 36, cy: 92, r: 5.2 }],
  },
  "9": {
    width: 68,
    path: "M 34 24 V 104 M 12 40 C 14 72 54 72 56 40",
  },
  "?": {
    width: 76,
    path: "M 10 34 C 30 38 38 52 38 106 M 66 34 C 46 38 38 52 38 72",
  },
  "!": {
    width: 44,
    path: "M 14 22 V 76 L 28 60 V 108",
  },
  ".": {
    width: 56,
    path: "M 44 74 L 10 90 H 46",
  },
  repeat: {
    width: 68,
    path: "M 12 44 L 56 88 H 12 L 56 44",
  },
  "\"": {
    width: 62,
    path: "M 14 38 C 24 40 24 54 16 58 M 48 74 C 38 76 38 90 46 94",
  },
  ye: {
    width: 72,
    path: "M 10 44 H 58 L 38 88 H 10 L 28 66",
  },
  fe: {
    width: 78,
    path: "M 6 32 Q 39 10 72 32",
  },
};
