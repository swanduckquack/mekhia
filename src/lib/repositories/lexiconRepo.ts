import lexiconData from "@/data/lexicon.json";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LexiconEntry, PartOfSpeech } from "@/types/database";

const mockEntries = lexiconData as LexiconEntry[];

export async function getAllLexiconEntries(): Promise<LexiconEntry[]> {
  if (isMockDataMode()) {
    return [...mockEntries].sort((a, b) =>
      a.headword.replace(/^-/, "").localeCompare(b.headword.replace(/^-/, ""))
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .order("headword", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch lexicon_entries: ${error.message}`);
  }

  return (data ?? []) as LexiconEntry[];
}

export async function getLexiconEntryBySlug(
  slug: string
): Promise<LexiconEntry | null> {
  if (isMockDataMode()) {
    return mockEntries.find((entry) => entry.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch lexicon entry "${slug}": ${error.message}`);
  }

  return (data as LexiconEntry | null) ?? null;
}

export async function getLexiconEntriesByPos(
  pos: PartOfSpeech
): Promise<LexiconEntry[]> {
  if (isMockDataMode()) {
    return mockEntries.filter((entry) => entry.pos === pos);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .eq("pos", pos)
    .order("headword", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch lexicon entries for pos "${pos}": ${error.message}`);
  }

  return (data ?? []) as LexiconEntry[];
}
