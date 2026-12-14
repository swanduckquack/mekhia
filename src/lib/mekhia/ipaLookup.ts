import lexiconData from "@/data/lexicon.json";
import type { LexiconEntry } from "@/types/database";

const entries = lexiconData as LexiconEntry[];

/**
 * Authoritative Vreyan -> IPA lookup map built from all 612 lexicon entries.
 * Ensures every Mekhia rendering (even full sentences without explicit IPA)
 * uses exact IPA spelling rather than raw romanization guesses.
 */
const WORD_IPA_MAP = new Map<string, string>();
let MAX_PHRASE_WORDS = 1;

function stripBrackets(ipa: string): string {
  return ipa.replace(/[\[\]\/]/g, "").trim();
}

function initLookup() {
  if (WORD_IPA_MAP.size > 0) return;

  for (const entry of entries) {
    const key = entry.headword.trim().toLowerCase();
    const cleanIpa = stripBrackets(entry.ipa);
    if (!key || !cleanIpa) continue;
    WORD_IPA_MAP.set(key, cleanIpa);
    const wordCount = key.split(/\s+/).length;
    if (wordCount > MAX_PHRASE_WORDS) MAX_PHRASE_WORDS = wordCount;
  }

  // Verified forms from kudul_evolution_tree_final.png & Vreyan - Mekhia.docx
  const extras: Record<string, string> = {
    "vi rre ya": "vi.rɛ:.jɑ",
    "ve ray an": "vi.rɛ:.jɑ",
    "vreyan": "vi.rɛ:.jɑ",
    "kudul": "ku.dul",
    "ku dul": "ku.dul",
    "merr": "mɛr",
    "me rr": "mɛr",
    "old merr": "soʊɾ.mɛr",
    "old vreyan": "soʊɾ.vi.rɛ:.jɑ",
    "helayan": "hɛ.lɑ.jɑ",
    "odain": "oʊ.dɑ.in",
    "lekan": "lɛ.kɑn",
    "azuvian": "ɑ.zu",
    "tijan": "ti.ʒɑ",
    "sazarian": "sɑ.zɑ",
    "me khi a": "mɛ.χi.jɑ",
    "me khi ya": "mɛ.χi.jɑ",
    "mekhia": "mɛ.χi.jɑ",
    "si": "si",
    "ye": "jɛ",
    "ay": "eɪ",
    "ni": "ni",
    "seb": "sɛb",
    "ret": "ɾɛt",
    "yi": "ji",
    "sylas": "si.lɑs",
    "meres": "mɛ:.rɛs",
    "lausier": "lɔ.sɛ:r",
  };

  for (const [k, v] of Object.entries(extras)) {
    if (!WORD_IPA_MAP.has(k)) WORD_IPA_MAP.set(k, v);
  }
}

/**
 * Resolve a single hyphenated Vreyan token like "I-Thi", "Es-Jo-Eth", "Lo-Sha"
 * into authoritative IPA by looking up prefixes, roots, and suffixes.
 */
function resolveSingleToken(token: string): string | null {
  const lower = token.toLowerCase();
  const exact = WORD_IPA_MAP.get(lower);
  if (exact) return exact;

  // Handle hyphenated morphological forms (e.g. "I-Yi-Sha", "Es-Jo-Eth", "Vakh-Eth")
  if (lower.includes("-")) {
    const parts = lower.split("-").filter(Boolean);
    const resolved: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const asPrefix = i < parts.length - 1 ? WORD_IPA_MAP.get(`${part}-`) : undefined;
      const asSuffix = i > 0 ? WORD_IPA_MAP.get(`-${part}`) : undefined;
      const asWord = WORD_IPA_MAP.get(part);
      const found = asPrefix ?? asSuffix ?? asWord;
      if (found) {
        resolved.push(found);
      } else {
        // Fallback romanized approximation for unknown morpheme
        resolved.push(romanChunkToIpa(part));
      }
    }
    return resolved.join(".");
  }

  return null;
}

/**
 * Clean fallback romanization-to-IPA converter for proper nouns or words
 * not yet in the 612-word lexicon.
 */
function romanChunkToIpa(chunk: string): string {
  return chunk
    .toLowerCase()
    .replace(/kh/g, "χ")
    .replace(/th/g, "ð")
    .replace(/sh/g, "ʃ")
    .replace(/ng/g, "ŋ")
    .replace(/rr/g, "R") // placeholder for trill /r/
    .replace(/r/g, "ɾ")
    .replace(/R/g, "r")
    .replace(/ay|ey/g, "eɪ")
    .replace(/aw/g, "ɔ")
    .replace(/y/g, "j")
    .replace(/j/g, "ʒ")
    .replace(/a/g, "ɑ")
    .replace(/e/g, "ɛ")
    .replace(/o/g, "oʊ")
    .replace(/x/g, "ks");
}

/**
 * Convert any Vreyan phrase or full sentence (with punctuation) into
 * authoritative IPA using greedy longest-match against the 612-word lexicon.
 * Preserves Hol Bas punctuation (., !, ?, «, ») and digits (0-9).
 */
export function resolveVreyanToIpa(text: string): string {
  initLookup();

  // Split into alternating word tokens and punctuation tokens
  const rawParts = text
    .trim()
    .split(/(\s+|[.,!?«»"])/)
    .filter((p) => p.length > 0 && !/^\s+$/.test(p));

  const out: string[] = [];
  let i = 0;

  while (i < rawParts.length) {
    const part = rawParts[i];

    // Preserve Hol Bas punctuation and digits verbatim
    if (/^[.,!?«»"]$/.test(part) || /^\d+$/.test(part)) {
      if (part !== ",") out.push(part);
      i += 1;
      continue;
    }

    // Try longest multi-word lexicon match (e.g., "I Rra Is Kha I El", "Tay Vas Trra", "Law Serr")
    let matchedLen = 0;
    let matchedIpa: string | null = null;

    const maxTry = Math.min(MAX_PHRASE_WORDS, rawParts.length - i);
    for (let len = maxTry; len >= 1; len--) {
      const slice = rawParts.slice(i, i + len);
      if (slice.some((s) => /^[.,!?«»"]$/.test(s))) continue;
      const candidate = slice.join(" ").toLowerCase();
      const found = WORD_IPA_MAP.get(candidate);
      if (found) {
        matchedLen = len;
        matchedIpa = found;
        break;
      }
    }

    if (matchedIpa) {
      out.push(matchedIpa);
      i += matchedLen;
      continue;
    }

    // Try single hyphenated token (e.g. "I-Thi", "Es-Jo-Eth", "Lo-Bikh")
    const singleResolved = resolveSingleToken(part);
    if (singleResolved) {
      out.push(singleResolved);
      i += 1;
      continue;
    }

    // Fallback to clean roman->IPA
    out.push(romanChunkToIpa(part));
    i += 1;
  }

  return out.join(".");
}
