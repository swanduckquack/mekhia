import charactersData from "@/data/characters.json";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Character } from "@/types/database";

const mockCharacters = charactersData as Character[];

export async function getAllCharacters(): Promise<Character[]> {
  if (isMockDataMode()) {
    return [...mockCharacters];
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch characters: ${error.message}`);
  }

  return (data ?? []) as Character[];
}

export async function getCharacterBySlug(
  slug: string
): Promise<Character | null> {
  if (isMockDataMode()) {
    return mockCharacters.find((c) => c.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch character "${slug}": ${error.message}`);
  }

  return (data as Character | null) ?? null;
}
