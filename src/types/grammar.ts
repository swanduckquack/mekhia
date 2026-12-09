export interface TypologyBadge {
  label: string;
  category: string;
}

export interface LineageNode {
  id: string;
  name: string;
  vreyanName?: string;
  era: string;
  status: "Ancestral" | "Branch" | "Extinct" | "Living";
  notes: string;
}

export interface VowelPhoneme {
  ipa: string;
  romanization: string;
  cue: string;
  type: "monophthong" | "diphthong";
  height: "High" | "Mid" | "Low";
  backness: "Front" | "Central" | "Back";
  rounded: boolean;
  exampleVreyan: string;
  exampleGloss: string;
}

export type ConsonantPlace =
  | "Labial"
  | "Dental / Alveolar"
  | "Post-Alveolar / Palatal"
  | "Velar / Uvular"
  | "Glottal";

export type ConsonantManner =
  | "Plosive"
  | "Nasal"
  | "Fricative"
  | "Trill / Tap"
  | "Approximant";

export interface ConsonantPhoneme {
  ipa: string;
  romanization: string;
  voiced: boolean;
  place: ConsonantPlace;
  manner: ConsonantManner;
  note?: string;
}

export interface MinimalPair {
  left: { form: string; ipa: string; gloss: string };
  right: { form: string; ipa: string; gloss: string };
  contrast: string;
}

export interface OrthographyRule {
  id: string;
  title: string;
  summary: string;
  examples: {
    input: string;
    output: string;
    note: string;
  }[];
}

export interface MekhiaMark {
  name: string;
  vreyanPreview: string;
  category: "Hol Bas (Punctuation)" | "Specialized Mark";
  function: string;
  example?: string;
}

export interface PronounAxisRow {
  id: string;
  speaker: "Royal" | "Commoner";
  addressee: "Royal" | "Commoner";
  label: string;
  firstSingular: { form: string; ipa: string; slug?: string };
  secondSingular: { form: string; ipa: string; slug?: string };
  firstPlural: string;
  secondPlural: string;
  registerNote: string;
}

export interface ThirdPersonPronoun {
  form: string;
  plural: string;
  ipa: string;
  meaning: string;
  note: string;
}

export interface NounPhraseSlot {
  slot: number;
  role: string;
  options: string;
  exampleWord: string;
  exampleGloss: string;
  slug?: string;
  notes: string;
}

export interface TenseFormula {
  tense: string;
  prefix: string;
  ipa: string;
  slug?: string;
  rule: string;
  example: {
    vreyan: string;
    gloss: string;
    en: string;
  };
}

export interface PassivePattern {
  title: string;
  formula: string;
  vreyan: string;
  gloss: string;
  en: string;
  note: string;
}

export interface PostpositionItem {
  form: string;
  ipa: string;
  meaning: string;
  usage: string;
}

export interface InterrogativeItem {
  form: string;
  ipa: string;
  meaning: string;
  example: string;
  en: string;
}

export interface NumeralItem {
  value: string;
  form: string;
  ipa: string;
  kind: "digit" | "multiplier";
}

export interface GrammarReferenceData {
  typology: {
    badges: TypologyBadge[];
    lineage: LineageNode[];
  };
  phonology: {
    vowels: VowelPhoneme[];
    places: ConsonantPlace[];
    manners: ConsonantManner[];
    consonants: ConsonantPhoneme[];
    rhoticContrast: MinimalPair;
    archaicXCallout: {
      grapheme: string;
      ipa: string;
      rule: string;
      examples: { form: string; gloss: string }[];
    };
  };
  orthography: {
    syllableTemplates: { template: string; label: string; example: string }[];
    rules: OrthographyRule[];
    marks: MekhiaMark[];
  };
  pronounsAndNp: {
    socialAxes: PronounAxisRow[];
    thirdPerson: ThirdPersonPronoun[];
    pluralizerPrefix: string;
    nonProDropRule: string;
    npSlots: NounPhraseSlot[];
    npExampleFull: {
      vreyan: string;
      gloss: string;
      en: string;
    };
  };
  verbsAndClause: {
    tenses: TenseFormula[];
    copulaRule: {
      form: string;
      summary: string;
      negativeElision: {
        input: string;
        output: string;
        gloss: string;
      };
    };
    passivePatterns: PassivePattern[];
    postpositions: PostpositionItem[];
    interrogatives: InterrogativeItem[];
    numerals: {
      digits: NumeralItem[];
      multipliers: NumeralItem[];
      ordinalSuffix: string;
      ordinalExample: string;
    };
  };
}
