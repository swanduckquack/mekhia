export type PartOfSpeech =
  | "n."
  | "prop.n."
  | "v."
  | "adv."
  | "adj."
  | "conj."
  | "postp."
  | "num."
  | "interj."
  | "clf."
  | "pref."
  | "suff."
  | "hon."
  | "part."
  | "dem.pron."
  | "interrog.pron."
  | "interrog.adv."
  | "pron."
  | "root";

export interface LexiconDefinition {
  num: number;
  text: string;
  register?: "Royal" | "Formal" | "Common" | "Casual" | "Archaic" | "Liturgical" | string;
}

export interface LexiconExample {
  vreyan: string;
  gloss: string;
  en: string;
}

export interface LexiconEntry {
  id: string;
  slug: string;
  headword: string;
  headword_th?: string | null;
  ipa: string;
  pos: PartOfSpeech;
  definitions: LexiconDefinition[];
  definitions_th?: LexiconDefinition[];
  literal?: string | null;
  literal_th?: string | null;
  origin?: string | null;
  etymology: string | null;
  etymology_th?: string | null;
  example: LexiconExample | null;
  example_th?: string | null;
  see_also: string[];
  auto_related?: string[];
  audio_url: string | null;
  /** Optional manual TTS respelling (sheet column "tts_text"), sent verbatim to the voice */
  tts_text?: string | null;
}

export interface Character {
  id: string;
  slug: string;
  name: string;
  vreyan_name: string;
  title: string;
  faction: string;
  region: string;
  summary: string;
  portrait_url: string | null;
  accent_color: string | null;
}

export interface Location {
  id: string;
  slug: string;
  name: string;
  vreyan_name: string;
  region: string;
  category: "Continent" | "Kingdom" | "City" | "Landmark" | "Sea" | string;
  description: string;
  coordinates: { x: number; y: number } | null;
}

export interface TimelineEra {
  id: string;
  slug: string;
  title: string;
  vreyan_title: string;
  date_range: string;
  sort_order: number;
  summary: string;
  key_events: string[];
}
