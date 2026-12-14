import {
  CONSONANT_MAP,
  EMPTY_VOWEL_PATH,
  EMPTY_VOWEL_WIDTH,
  MARK_MAP,
  NUMERAL_MAP,
  VOWEL_MAP,
  type MekhiaSymbolGlyph,
  type MekhiaVowelGlyph,
} from "@/lib/mekhia/glyphs";
import { resolveVreyanToIpa } from "@/lib/mekhia/ipaLookup";

export interface MekhiaCell {
  kind: "syllable" | "symbol";
  baseKey: string;
  basePath: string;
  baseWidth: number;
  advanceWidth: number;
  vowel?: MekhiaVowelGlyph;
  symbol?: MekhiaSymbolGlyph;
  /** True ONLY when this consonant clusters with the NEXT consonant in the SAME syllable */
  connectNext?: boolean;
  /** True when followed by a clause pause (e.g. after Hol Bas punctuation) */
  afterPunctuation?: boolean;
  isPrefix?: boolean;
  isSuffix?: boolean;
}

export interface MekhiaWord {
  cells: MekhiaCell[];
  totalWidth: number;
}

interface PhonemeToken {
  kind: "C" | "V" | "SYM" | "BREAK";
  key: string;
}

/**
 * Tokenize authoritative IPA (including optional Hol Bas punctuation and digits).
 * Syllable dots '.' between phonemes become BREAK tokens (preventing false Fe Bas clusters);
 * a trailing '.' (or '.' before whitespace/end) becomes the Un Bas period symbol.
 */
function tokenizeIpa(ipa: string): PhonemeToken[] {
  const cleaned = ipa.replace(/[\[\]\/]/g, "").trim();
  const tokens: PhonemeToken[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    const nextCh = cleaned[i + 1];

    // Whitespace inside continuous script becomes a syllable break (NO visual word space)
    if (/\s/.test(ch)) {
      tokens.push({ kind: "BREAK", key: " " });
      i += 1;
      continue;
    }

    // Period: Un Bas if at very end or followed by whitespace/quote; otherwise syllable separator
    if (ch === ".") {
      const isSentenceEnd =
        !nextCh || /\s/.test(nextCh) || nextCh === "\"" || nextCh === "»";
      if (isSentenceEnd) {
        tokens.push({ kind: "SYM", key: "." });
      } else {
        tokens.push({ kind: "BREAK", key: "." });
      }
      i += 1;
      continue;
    }

    if (ch === "-") {
      tokens.push({ kind: "BREAK", key: "-" });
      i += 1;
      continue;
    }

    // Other Hol Bas punctuation
    if (ch === "!" || ch === "?" || ch === "\"" || ch === "«" || ch === "»") {
      tokens.push({
        kind: "SYM",
        key: ch === "«" || ch === "»" ? "\"" : ch,
      });
      i += 1;
      continue;
    }

    // Digits 0-9
    if (NUMERAL_MAP[ch]) {
      tokens.push({ kind: "SYM", key: ch });
      i += 1;
      continue;
    }

    // 2-char IPA diphthongs & /ks/
    const pair = cleaned.slice(i, i + 2);
    const hasColonAfterPair = cleaned[i + 2] === ":";

    if (pair === "eɪ") {
      tokens.push({ kind: "V", key: hasColonAfterPair ? "ey:" : "ey" });
      i += hasColonAfterPair ? 3 : 2;
      continue;
    }
    if (pair === "oʊ") {
      tokens.push({ kind: "V", key: hasColonAfterPair ? "o:" : "o" });
      i += hasColonAfterPair ? 3 : 2;
      continue;
    }
    if (pair === "ks") {
      tokens.push({ kind: "C", key: "x" });
      i += 2;
      continue;
    }

    // Single-char IPA vowels (with optional ':')
    const isLong = nextCh === ":";
    const vowelLookup: Record<string, string> = {
      ɑ: "a",
      a: "a",
      ɛ: "e",
      e: "e",
      i: "i",
      u: "u",
      ɔ: "aw",
      o: "o",
    };

    if (vowelLookup[ch]) {
      const baseV = vowelLookup[ch];
      tokens.push({ kind: "V", key: isLong ? `${baseV}:` : baseV });
      i += isLong ? 2 : 1;
      continue;
    }

    // Single-char IPA consonants
    const consonantLookup: Record<string, string> = {
      g: "g",
      χ: "kh",
      k: "k",
      b: "b",
      p: "p",
      d: "d",
      t: "t",
      ð: "th",
      f: "f",
      v: "v",
      m: "m",
      n: "n",
      s: "s",
      ʃ: "sh",
      z: "z",
      h: "h",
      ʒ: "j",
      y: "j",
      l: "l",
      r: "rr",
      ɾ: "r",
      w: "w",
      j: "y",
      ŋ: "ng",
    };

    if (consonantLookup[ch]) {
      tokens.push({ kind: "C", key: consonantLookup[ch] });
      i += 1;
      continue;
    }

    i += 1;
  }

  return tokens;
}

const CELL_SIDEBEARING = 2;
const CLUSTER_SIDEBEARING = 0;

/**
 * Curved-right consonants where right-side 'a' tucks closely along the diagonal slant.
 */
const TUCKED_RIGHT_A_KEYS = new Set(["g", "kh", "k", "d", "t", "th", "f", "v"]);

function computeExtraVowelWidth(baseKey: string, vowel?: MekhiaVowelGlyph): number {
  if (!vowel || vowel.position !== "right") return 0;
  // On 'y' (ya yakh), 'a' / 'a:' sits horizontally ON TOP -> zero extra right width!
  if (baseKey === "y" && (vowel.key === "a" || vowel.key === "a:")) {
    return 0;
  }
  // Tucked closer on curved-right consonants
  if (TUCKED_RIGHT_A_KEYS.has(baseKey) && (vowel.key === "a" || vowel.key === "a:")) {
    return Math.max(8, vowel.extraWidth - 8);
  }
  return Math.max(10, vowel.extraWidth - 4);
}

function buildContinuousStream(
  tokens: PhonemeToken[],
  isPrefixWord: boolean,
  isSuffixWord: boolean
): MekhiaWord[] {
  const cells: MekhiaCell[] = [];
  let i = 0;

  while (i < tokens.length) {
    const tok = tokens[i];

    if (tok.kind === "BREAK") {
      i += 1;
      continue;
    }

    if (tok.kind === "SYM") {
      const symbol = NUMERAL_MAP[tok.key] ?? MARK_MAP[tok.key];
      if (symbol) {
        const isTerminalPunct = tok.key === "." || tok.key === "!" || tok.key === "?";
        cells.push({
          kind: "symbol",
          baseKey: tok.key,
          basePath: symbol.path,
          baseWidth: symbol.width,
          advanceWidth: symbol.width + (isTerminalPunct ? 10 : CELL_SIDEBEARING),
          symbol,
          afterPunctuation: isTerminalPunct,
        });
      }
      i += 1;
      continue;
    }

    if (tok.kind === "C") {
      const glyph = CONSONANT_MAP[tok.key] ?? CONSONANT_MAP.k;
      const next = tokens[i + 1];

      if (next && next.kind === "V") {
        const vowel = VOWEL_MAP[next.key];
        const extra = computeExtraVowelWidth(glyph.key, vowel);
        cells.push({
          kind: "syllable",
          baseKey: glyph.key,
          basePath: glyph.path,
          baseWidth: glyph.width,
          advanceWidth: glyph.width + extra + CELL_SIDEBEARING,
          vowel,
        });
        i += 2;
      } else {
        // Fe Bas ONLY binds consecutive consonants in the SAME syllable (no BREAK in between)
        const connectsToNextConsonant = Boolean(next && next.kind === "C");
        cells.push({
          kind: "syllable",
          baseKey: glyph.key,
          basePath: glyph.path,
          baseWidth: glyph.width,
          advanceWidth:
            glyph.width +
            (connectsToNextConsonant ? CLUSTER_SIDEBEARING : CELL_SIDEBEARING),
          connectNext: connectsToNextConsonant,
        });
        i += 1;
      }
      continue;
    }

    if (tok.kind === "V") {
      const vowel = VOWEL_MAP[tok.key];
      const extra = computeExtraVowelWidth("empty", vowel);
      cells.push({
        kind: "syllable",
        baseKey: "empty",
        basePath: EMPTY_VOWEL_PATH,
        baseWidth: EMPTY_VOWEL_WIDTH,
        advanceWidth: EMPTY_VOWEL_WIDTH + extra + CELL_SIDEBEARING,
        vowel,
      });
      i += 1;
      continue;
    }

    i += 1;
  }

  if (cells.length > 0) {
    if (isPrefixWord) cells[cells.length - 1].isPrefix = true;
    if (isSuffixWord) cells[0].isSuffix = true;
  }

  if (cells.length === 0) return [];

  // Continuous scriptio continua: no spaces between words!
  // Only split into chunks at terminal Hol Bas punctuation so long multi-sentence paragraphs can wrap cleanly.
  const chunks: MekhiaWord[] = [];
  let currentChunk: MekhiaCell[] = [];

  for (const cell of cells) {
    currentChunk.push(cell);
    if (cell.afterPunctuation) {
      chunks.push({
        cells: currentChunk,
        totalWidth: currentChunk.reduce((s, c) => s + c.advanceWidth, 0),
      });
      currentChunk = [];
    }
  }

  if (currentChunk.length > 0) {
    chunks.push({
      cells: currentChunk,
      totalWidth: currentChunk.reduce((s, c) => s + c.advanceWidth, 0),
    });
  }

  return chunks;
}

/**
 * Always resolves Vreyan text to authoritative IPA first (via explicit `ipa` prop
 * or the 612-word lexicon lookup), then renders continuous no-space Mekhia script.
 */
export function transliterateToMekhia(text: string, ipa?: string): MekhiaWord[] {
  const trimmed = text.trim();
  const isPrefixWord = trimmed.endsWith("-");
  const isSuffixWord = trimmed.startsWith("-");

  const authoritativeIpa =
    ipa && ipa.trim().length > 0 ? ipa : resolveVreyanToIpa(trimmed);

  const tokens = tokenizeIpa(authoritativeIpa);
  return buildContinuousStream(tokens, isPrefixWord, isSuffixWord);
}
