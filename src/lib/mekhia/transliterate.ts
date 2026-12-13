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
  /** Subtle extra gap after a syllable boundary */
  afterSyllableBreak?: boolean;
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

function tokenizeIpa(ipa: string): PhonemeToken[][] {
  const cleaned = ipa.replace(/[\[\]\/]/g, "").trim();
  const rawWords = cleaned.split(/\s+/).filter(Boolean);
  const words: PhonemeToken[][] = [];

  for (const rawWord of rawWords) {
    const tokens: PhonemeToken[] = [];
    let i = 0;

    while (i < rawWord.length) {
      const ch = rawWord[i];
      if (ch === "." || ch === "-") {
        tokens.push({ kind: "BREAK", key: ch });
        i += 1;
        continue;
      }

      const pair = rawWord.slice(i, i + 2);
      const hasColonAfterPair = rawWord[i + 2] === ":";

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

      const isLong = rawWord[i + 1] === ":";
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

    if (tokens.some((t) => t.kind !== "BREAK")) {
      words.push(tokens);
    }
  }

  return words;
}

function tokenizeRoman(text: string): PhonemeToken[][] {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  const words: PhonemeToken[][] = [];

  for (const rawWord of rawWords) {
    const lower = rawWord.toLowerCase();
    const tokens: PhonemeToken[] = [];
    let i = 0;

    while (i < lower.length) {
      const ch = lower[i];

      if (
        ch === "." ||
        ch === "!" ||
        ch === "?" ||
        ch === "\"" ||
        ch === "«" ||
        ch === "»"
      ) {
        tokens.push({
          kind: "SYM",
          key: ch === "«" || ch === "»" ? "\"" : ch,
        });
        i += 1;
        continue;
      }

      if (NUMERAL_MAP[ch]) {
        tokens.push({ kind: "SYM", key: ch });
        i += 1;
        continue;
      }

      if (ch === "-") {
        tokens.push({ kind: "BREAK", key: "-" });
        i += 1;
        continue;
      }

      if (ch === "," || ch === "'") {
        i += 1;
        continue;
      }

      const two = lower.slice(i, i + 2);
      const isLongAfterTwo = lower[i + 2] === ":";
      const isLongAfterOne = lower[i + 1] === ":";

      if (two === "ay" || two === "ey") {
        tokens.push({ kind: "V", key: isLongAfterTwo ? "ey:" : "ey" });
        i += isLongAfterTwo ? 3 : 2;
        continue;
      }
      if (two === "aw") {
        tokens.push({ kind: "V", key: isLongAfterTwo ? "aw:" : "aw" });
        i += isLongAfterTwo ? 3 : 2;
        continue;
      }

      if (
        two === "kh" ||
        two === "th" ||
        two === "sh" ||
        two === "rr" ||
        two === "ng"
      ) {
        tokens.push({ kind: "C", key: two });
        i += 2;
        continue;
      }

      if (ch === "a" || ch === "e" || ch === "i" || ch === "o" || ch === "u") {
        tokens.push({ kind: "V", key: isLongAfterOne ? `${ch}:` : ch });
        i += isLongAfterOne ? 2 : 1;
        continue;
      }

      if (CONSONANT_MAP[ch]) {
        tokens.push({ kind: "C", key: ch });
        i += 1;
        continue;
      }

      i += 1;
    }

    if (tokens.some((t) => t.kind !== "BREAK")) {
      words.push(tokens);
    }
  }

  return words;
}

const CELL_SIDEBEARING = 3;
const CLUSTER_SIDEBEARING = 0;

function buildCellsFromTokens(
  tokens: PhonemeToken[],
  isPrefixWord: boolean,
  isSuffixWord: boolean
): MekhiaWord {
  const cells: MekhiaCell[] = [];
  let i = 0;

  while (i < tokens.length) {
    const tok = tokens[i];

    if (tok.kind === "BREAK") {
      if (cells.length > 0) {
        cells[cells.length - 1].afterSyllableBreak = true;
      }
      i += 1;
      continue;
    }

    if (tok.kind === "SYM") {
      const symbol = NUMERAL_MAP[tok.key] ?? MARK_MAP[tok.key];
      if (symbol) {
        cells.push({
          kind: "symbol",
          baseKey: tok.key,
          basePath: symbol.path,
          baseWidth: symbol.width,
          advanceWidth: symbol.width + CELL_SIDEBEARING,
          symbol,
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
        const extra = vowel?.extraWidth ?? 0;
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
      const extra = vowel?.extraWidth ?? 0;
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

  const totalWidth = cells.reduce(
    (sum, c) => sum + c.advanceWidth + (c.afterSyllableBreak ? 2 : 0),
    0
  );
  return { cells, totalWidth };
}

export function transliterateToMekhia(text: string, ipa?: string): MekhiaWord[] {
  const trimmed = text.trim();
  const isPrefixWord = trimmed.endsWith("-");
  const isSuffixWord = trimmed.startsWith("-");

  const tokenWords =
    ipa && ipa.trim().length > 0 ? tokenizeIpa(ipa) : tokenizeRoman(trimmed);

  return tokenWords.map((tokens, idx) =>
    buildCellsFromTokens(
      tokens,
      isPrefixWord && idx === tokenWords.length - 1,
      isSuffixWord && idx === 0
    )
  );
}
