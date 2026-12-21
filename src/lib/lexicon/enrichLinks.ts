import type { LexiconEntry } from "@/types/database";

const MAX_AUTO_RELATED = 10;

function headwordTokens(headword: string): string[] {
  return headword
    .toLowerCase()
    .replace(/^-+|-+$/g, "")
    .split(/[\s-]+/)
    .filter(Boolean);
}

/**
 * Enriches a lexicon dataset (from Google Sheets, local JSON, or Supabase) with:
 * 1. Automatic two-way (reciprocal) `see_also` links.
 * 2. Smart auto-detected compound/root relationships (`auto_related`),
 *    deduplicated against manual `see_also` entries.
 */
export function enrichLexiconLinks(entries: LexiconEntry[]): LexiconEntry[] {
  const bySlug = new Map<string, LexiconEntry>();
  const seeAlsoSets = new Map<string, Set<string>>();

  for (const entry of entries) {
    bySlug.set(entry.slug, entry);
    seeAlsoSets.set(entry.slug, new Set());
  }

  // 1. Two-way reciprocal `see_also` links
  for (const entry of entries) {
    const mySet = seeAlsoSets.get(entry.slug)!;
    for (const targetSlug of entry.see_also ?? []) {
      if (targetSlug === entry.slug || !bySlug.has(targetSlug)) continue;
      mySet.add(targetSlug);
      seeAlsoSets.get(targetSlug)!.add(entry.slug);
    }
  }

  // 2. Index candidate roots by normalized token phrase (ignore tiny < 3-char roots to prevent noise)
  const phraseToSlug = new Map<string, string>();
  for (const entry of entries) {
    // Skip affixes (-eth, i-, etc.) from raw substring compound matching
    if (entry.headword.startsWith("-") || entry.headword.endsWith("-")) continue;
    const tokens = headwordTokens(entry.headword);
    if (tokens.length === 0) continue;
    const joined = tokens.join(" ");
    if (joined.replace(/\s+/g, "").length < 3) continue;
    if (!phraseToSlug.has(joined)) {
      phraseToSlug.set(joined, entry.slug);
    }
  }

  const autoSets = new Map<string, Set<string>>();
  for (const entry of entries) {
    autoSets.set(entry.slug, new Set());
  }

  // Detect contiguous whole-token root matches inside multi-token compounds
  for (const entry of entries) {
    const tokens = headwordTokens(entry.headword);
    if (tokens.length < 2) continue;

    const compoundSet = autoSets.get(entry.slug)!;

    for (let start = 0; start < tokens.length; start++) {
      for (let end = start + 1; end <= tokens.length; end++) {
        // Skip the full phrase itself
        if (start === 0 && end === tokens.length) continue;
        const subPhrase = tokens.slice(start, end).join(" ");
        const rootSlug = phraseToSlug.get(subPhrase);
        if (!rootSlug || rootSlug === entry.slug) continue;

        compoundSet.add(rootSlug);
        autoSets.get(rootSlug)!.add(entry.slug);
      }
    }
  }

  // 3. Dedicated root-word matching (supports short 1-2 char roots like "U-", "Ha-", "I-", "A-")
  for (const rootEntry of entries) {
    if (rootEntry.pos !== "root") continue;
    const rootTokens = headwordTokens(rootEntry.headword);
    if (rootTokens.length !== 1) continue;
    const token = rootTokens[0];
    const isPrefixRoot = rootEntry.headword.trim().endsWith("-");
    const isSuffixRoot = rootEntry.headword.trim().startsWith("-");

    for (const candidate of entries) {
      if (candidate.slug === rootEntry.slug) continue;
      const candTokens = headwordTokens(candidate.headword);
      if (candTokens.length < 2) continue;

      const matched = isPrefixRoot
        ? candTokens[0] === token
        : isSuffixRoot
        ? candTokens[candTokens.length - 1] === token
        : candTokens.includes(token);

      if (matched) {
        autoSets.get(rootEntry.slug)!.add(candidate.slug);
        autoSets.get(candidate.slug)!.add(rootEntry.slug);
      }
    }
  }

  // Assemble final enriched entries
  return entries.map((entry) => {
    const seeAlso = Array.from(seeAlsoSets.get(entry.slug)!);
    const seeAlsoLookup = new Set(seeAlso);
    const limit = entry.pos === "root" ? 24 : MAX_AUTO_RELATED;

    const autoRelated = Array.from(autoSets.get(entry.slug)!)
      .filter((s) => !seeAlsoLookup.has(s))
      .sort((a, b) => {
        const ha = bySlug.get(a)?.headword ?? a;
        const hb = bySlug.get(b)?.headword ?? b;
        return ha.localeCompare(hb);
      })
      .slice(0, limit);

    return {
      ...entry,
      see_also: seeAlso,
      auto_related: autoRelated,
    };
  });
}
