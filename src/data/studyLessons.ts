export interface MekhiaGlyphQuestion {
  id: string;
  vreyan: string;
  ipa: string;
  labelEn: string;
  labelTh: string;
  kind: "consonant" | "syllable";
}

export type GrammarDrillTopic = "pronouns" | "tenses" | "classifiers";

export interface GrammarDrillQuestion {
  id: string;
  topic: GrammarDrillTopic;
  promptEn: string;
  promptTh: string;
  hintEn?: string;
  hintTh?: string;
  options: {
    label: string;
    ipa?: string;
  }[];
  correctIndex: number;
  explanationEn: string;
  explanationTh: string;
}

export interface SentencePuzzle {
  id: string;
  categoryEn: string;
  categoryTh: string;
  meaningEn: string;
  meaningTh: string;
  /** Ordered Vreyan word tiles */
  tiles: string[];
  /** Interlinear gloss for each tile */
  gloss: string[];
  /** Optional IPA override for Mekhia preview */
  ipa?: string;
  noteEn: string;
  noteTh: string;
}

export const MEKHIA_GLYPH_DRILLS: MekhiaGlyphQuestion[] = [
  { id: "g-b", vreyan: "Ba", ipa: "[bɑ]", labelEn: "ba", labelTh: "บา (ba)", kind: "syllable" },
  { id: "g-d", vreyan: "Da", ipa: "[dɑ]", labelEn: "da", labelTh: "ดา (da)", kind: "syllable" },
  { id: "g-f", vreyan: "Fa", ipa: "[fɑ]", labelEn: "fa", labelTh: "ฟา (fa)", kind: "syllable" },
  { id: "g-g", vreyan: "Ga", ipa: "[gɑ]", labelEn: "ga", labelTh: "กา (ga)", kind: "syllable" },
  { id: "g-h", vreyan: "Ha", ipa: "[hɑ]", labelEn: "ha", labelTh: "ฮา (ha)", kind: "syllable" },
  { id: "g-j", vreyan: "Ja", ipa: "[ʒɑ]", labelEn: "ja", labelTh: "ฌา (ja)", kind: "syllable" },
  { id: "g-k", vreyan: "Ka", ipa: "[kɑ]", labelEn: "ka", labelTh: "คา (ka)", kind: "syllable" },
  { id: "g-kh", vreyan: "Kha", ipa: "[χɑ]", labelEn: "kha", labelTh: "ฆา (kha)", kind: "syllable" },
  { id: "g-l", vreyan: "La", ipa: "[lɑ]", labelEn: "la", labelTh: "ลา (la)", kind: "syllable" },
  { id: "g-m", vreyan: "Ma", ipa: "[mɑ]", labelEn: "ma", labelTh: "มา (ma)", kind: "syllable" },
  { id: "g-n", vreyan: "Na", ipa: "[nɑ]", labelEn: "na", labelTh: "นา (na)", kind: "syllable" },
  { id: "g-p", vreyan: "Pa", ipa: "[pɑ]", labelEn: "pa", labelTh: "พา (pa)", kind: "syllable" },
  { id: "g-r", vreyan: "Ra", ipa: "[ɾɑ]", labelEn: "ra (tap)", labelTh: "รา (r แตะ)", kind: "syllable" },
  { id: "g-rr", vreyan: "Rra", ipa: "[rɑ]", labelEn: "rra (trill)", labelTh: "รรา (rr รัว)", kind: "syllable" },
  { id: "g-s", vreyan: "Sa", ipa: "[sɑ]", labelEn: "sa", labelTh: "ซา (sa)", kind: "syllable" },
  { id: "g-sh", vreyan: "Sha", ipa: "[ʃɑ]", labelEn: "sha", labelTh: "ชา (sha)", kind: "syllable" },
  { id: "g-t", vreyan: "Ta", ipa: "[tɑ]", labelEn: "ta", labelTh: "ทา (ta)", kind: "syllable" },
  { id: "g-th", vreyan: "Tha", ipa: "[ðɑ]", labelEn: "tha", labelTh: "ธา (tha)", kind: "syllable" },
  { id: "g-v", vreyan: "Va", ipa: "[vɑ]", labelEn: "va", labelTh: "วา (va)", kind: "syllable" },
  { id: "g-w", vreyan: "Wa", ipa: "[wɑ]", labelEn: "wa", labelTh: "วา (wa)", kind: "syllable" },
  { id: "g-y", vreyan: "Ya", ipa: "[jɑ]", labelEn: "ya", labelTh: "ยา (ya)", kind: "syllable" },
  { id: "g-z", vreyan: "Za", ipa: "[zɑ]", labelEn: "za", labelTh: "ซา (za)", kind: "syllable" },
  { id: "g-vi", vreyan: "Vi", ipa: "[vi]", labelEn: "vi", labelTh: "วิ (vi)", kind: "syllable" },
  { id: "g-lo", vreyan: "Lo", ipa: "[loʊ]", labelEn: "lo", labelTh: "โล (lo)", kind: "syllable" },
  { id: "g-ve", vreyan: "Ve", ipa: "[vɛ]", labelEn: "ve", labelTh: "เว (ve)", kind: "syllable" },
  { id: "g-zu", vreyan: "Zu", ipa: "[zu:]", labelEn: "zu", labelTh: "ซู (zu)", kind: "syllable" },
  { id: "g-day", vreyan: "Day", ipa: "[deɪ:]", labelEn: "day", labelTh: "เดย์ (day)", kind: "syllable" },
  { id: "g-law", vreyan: "Law", ipa: "[lɔ]", labelEn: "law", labelTh: "ลอ (law)", kind: "syllable" },
];

export const GRAMMAR_DRILLS: GrammarDrillQuestion[] = [
  // === PRONOUNS ===
  {
    id: "p-1",
    topic: "pronouns",
    promptEn: "A royal noble speaks to another royal. Which pronoun means 'You'?",
    promptTh: "เชื้อพระวงศ์พูดกับเชื้อพระวงศ์ด้วยกัน ใช้สรรพนามใดแทน 'ท่าน'?",
    options: [
      { label: "Kha I", ipa: "[χɑ.i]" },
      { label: "Ekh", ipa: "[ɛχ]" },
      { label: "Jukh", ipa: "[ʒuχ]" },
      { label: "Ju", ipa: "[ʒu]" },
    ],
    correctIndex: 0,
    explanationEn: "Royal → Royal uses Rre (I) and Kha I (You).",
    explanationTh: "เชื้อพระวงศ์ → เชื้อพระวงศ์ ใช้ Rre (ข้าพเจ้า) และ Kha I (ท่าน)",
  },
  {
    id: "p-2",
    topic: "pronouns",
    promptEn: "A commoner addresses a duke or royal. Which pronoun means 'You'?",
    promptTh: "สามัญชนพูดกับดยุกหรือเชื้อพระวงศ์ ใช้คำใดแทน 'ท่าน'?",
    options: [
      { label: "Ju", ipa: "[ʒu]" },
      { label: "Ekh", ipa: "[ɛχ]" },
      { label: "Jukh", ipa: "[ʒuχ]" },
      { label: "Kha I", ipa: "[χɑ.i]" },
    ],
    correctIndex: 2,
    explanationEn: "Commoner → Royal uses Re (I) and Jukh (You).",
    explanationTh: "สามัญชน → เชื้อพระวงศ์ ใช้ Re (ข้า/ฉัน) และ Jukh (พระองค์/ท่าน)",
  },
  {
    id: "p-3",
    topic: "pronouns",
    promptEn: "A royal speaks down to a commoner. Which pronoun means 'You'?",
    promptTh: "เชื้อพระวงศ์ตรัสกับสามัญชน ใช้สรรพนามใดแทน 'เจ้า'?",
    options: [
      { label: "Ekh", ipa: "[ɛχ]" },
      { label: "Ju", ipa: "[ʒu]" },
      { label: "Kha I", ipa: "[χɑ.i]" },
      { label: "Bir", ipa: "[biɾ]" },
    ],
    correctIndex: 0,
    explanationEn: "Royal → Commoner pairs Rre (I) with Ekh (You).",
    explanationTh: "เชื้อพระวงศ์ → สามัญชน ใช้ Rre (เรา) คู่กับ Ekh (เจ้า)",
  },
  {
    id: "p-4",
    topic: "pronouns",
    promptEn: "How does a royal say 'I' (preserving the Old Merr trill)?",
    promptTh: "คำว่า 'ข้าพเจ้า' ในราชาศัพท์ (คงเสียงรัว rr จากเมอร์โบราณ) คือคำใด?",
    options: [
      { label: "Re", ipa: "[ɾɛ]" },
      { label: "Rre", ipa: "[rɛ]" },
      { label: "Si Re", ipa: "[si.ɾɛ]" },
      { label: "Wir", ipa: "[wiɾ]" },
    ],
    correctIndex: 1,
    explanationEn: "Rre [rɛ] is the royal 1st-person singular; Re [ɾɛ] is common.",
    explanationTh: "Rre [rɛ] เป็นสรรพนามบุรุษที่ 1 ราชาศัพท์ ส่วน Re [ɾɛ] ใช้ในระดับสามัญ",
  },
  {
    id: "p-5",
    topic: "pronouns",
    promptEn: "How do you pluralize any pronoun in Vreyan (e.g. 'We' in royal register)?",
    promptTh: "การทำสรรพนามให้เป็นพหูพจน์ (เช่น 'พวกเรา' ในราชาศัพท์) เติมหน่วยคำใดด้านหน้า?",
    options: [
      { label: "Si Rre", ipa: "[si.rɛ]" },
      { label: "Rre-Eth", ipa: "[rɛ.ɛð]" },
      { label: "Rre-Fu", ipa: "[rɛ.fu]" },
      { label: "Ve-Rre", ipa: "[vɛ.rɛ]" },
    ],
    correctIndex: 0,
    explanationEn: "Prefix Si- pluralizes pronouns: Si Rre, Si Re, Si Ju, Si Bir.",
    explanationTh: "เติม Si- ด้านหน้าสรรพนามเพื่อทำเป็นพหูพจน์ เช่น Si Rre, Si Re, Si Ju",
  },

  // === TENSES & VOICE ===
  {
    id: "t-1",
    topic: "tenses",
    promptEn: "Which prefix marks the continuous / present tense?",
    promptTh: "อุปสรรคใดใช้บอกปัจจุบันกาล / การกระทำที่กำลังดำเนินอยู่?",
    options: [
      { label: "I-", ipa: "[i]" },
      { label: "Lo-", ipa: "[loʊ]" },
      { label: "Ve-", ipa: "[vɛ]" },
      { label: "-Fu", ipa: "[fu]" },
    ],
    correctIndex: 1,
    explanationEn: "I- = Past, Lo- = Present/Continuous, Ve- = Future.",
    explanationTh: "I- = อดีต, Lo- = ปัจจุบัน/กำลังทำ, Ve- = อนาคต",
  },
  {
    id: "t-2",
    topic: "tenses",
    promptEn: "Add past tense I- to an i-initial verb root like 'I Sha'. What happens?",
    promptTh: "เมื่อเติมอดีตกาล I- หน้ากริยาที่ขึ้นต้นด้วยเสียง i (เช่น I Sha) จะเกิดการแทรกเสียงใด?",
    options: [
      { label: "I-I-Sha" },
      { label: "I-Yi-Sha" },
      { label: "Yi-Sha" },
      { label: "Lo-I-Sha" },
    ],
    correctIndex: 1,
    explanationEn: "Vreyan inserts glide -y- to break vowel hiatus: I- + I-Sha → I-Yi-Sha.",
    explanationTh: "ภาษาวิเรยาแทรกเสียง -y- เพื่อเลี่ยงสระชนกัน: I- + I-Sha → I-Yi-Sha",
  },
  {
    id: "t-3",
    topic: "tenses",
    promptEn: "Attach passive suffix -eth to 'Sep'. How does the final consonant assimilate?",
    promptTh: "เมื่อเติมปัจจัยกรรมวาจก -eth ท้ายรากศัพท์ 'Sep' พยัญชนะท้ายจะกลมกลืนเสียงเป็นอย่างไร?",
    options: [
      { label: "Sep-Eth" },
      { label: "Seb-Eth" },
      { label: "Sev-Eth" },
      { label: "Se-Eth" },
    ],
    correctIndex: 1,
    explanationEn: "Voiceless stops voice before -eth: p → b (Sep → Seb-Eth).",
    explanationTh: "พยัญชนะกักอโฆษะเปลี่ยนเป็นโฆษะหน้า -eth: p → b (Sep → Seb-Eth)",
  },
  {
    id: "t-4",
    topic: "tenses",
    promptEn: "How does negation 'Ne' merge with past-tense 'I-Vakh'?",
    promptTh: "คำปฏิเสธ 'Ne' เมื่ออยู่หน้ากริยาอดีตกาล 'I-Vakh' จะลดรูปอย่างไร?",
    options: [
      { label: "Ne I-Vakh" },
      { label: "Ni Vakh" },
      { label: "No Vakh" },
      { label: "Ne-Eth Vakh" },
    ],
    correctIndex: 1,
    explanationEn: "Negative elision merges Ne + I- into Ni (Ne + I-Vakh → Ni Vakh).",
    explanationTh: "การลดรูปคำปฏิเสธผสาน Ne + I- เป็น Ni (Ne + I-Vakh → Ni Vakh)",
  },
  {
    id: "t-5",
    topic: "tenses",
    promptEn: "Which suffix turns a noun root into a verb (e.g. 'name' → 'to name')?",
    promptTh: "ปัจจัยใดใช้เปลี่ยนคำนามให้เป็นคำกริยา (เช่น 'ชื่อ' → 'ตั้งชื่อ')?",
    options: [
      { label: "-Fu", ipa: "[fu]" },
      { label: "-Jo", ipa: "[ʒoʊ]" },
      { label: "-Eth", ipa: "[ɛð]" },
      { label: "-Ay", ipa: "[eɪ]" },
    ],
    correctIndex: 1,
    explanationEn: "-Jo is the verbalizer (Thi Es-Jo = to name); -Fu is the nominalizer.",
    explanationTh: "-Jo เปลี่ยนนามเป็นกริยา (Thi Es-Jo = ตั้งชื่อ) ส่วน -Fu เปลี่ยนกริยาเป็นนาม",
  },

  // === CLASSIFIERS ===
  {
    id: "c-1",
    topic: "classifiers",
    promptEn: "You are counting people ('Zan Ix ___', one person). Which classifier fits?",
    promptTh: "เมื่อนับจำนวนคน ('Zan Ix ___' หนึ่งคน) ต้องใช้ลักษณนามใด?",
    options: [
      { label: "Zen", ipa: "[zɛn]" },
      { label: "Ba I", ipa: "[bɑ.i]" },
      { label: "Od", ipa: "[ɔd]" },
      { label: "O In", ipa: "[oʊ.in]" },
    ],
    correctIndex: 0,
    explanationEn: "Zen is the mandatory classifier for humanoids.",
    explanationTh: "Zen เป็นลักษณนามสำหรับมนุษย์และสิ่งมีชีวิตรูปมนุษย์",
  },
  {
    id: "c-2",
    topic: "classifiers",
    promptEn: "Counting horses, snakes, or birds ('non-human living creatures'). Which classifier?",
    promptTh: "เมื่อนับสัตว์ เช่น ม้า งู หรือนก (สิ่งมีชีวิตที่ไม่ใช่มนุษย์) ใช้ลักษณนามใด?",
    options: [
      { label: "Zen", ipa: "[zɛn]" },
      { label: "Ba I", ipa: "[bɑ.i]" },
      { label: "Od", ipa: "[ɔd]" },
      { label: "Si", ipa: "[si]" },
    ],
    correctIndex: 1,
    explanationEn: "Ba I classifies all non-human animate creatures.",
    explanationTh: "Ba I เป็นลักษณนามสำหรับสัตว์และสิ่งมีชีวิตที่ไม่ใช่มนุษย์",
  },
  {
    id: "c-3",
    topic: "classifiers",
    promptEn: "Counting cities, stones, hearts, or ideas (inanimate & abstract). Which classifier?",
    promptTh: "เมื่อนับสิ่งของ เมือง หิน หัวใจ หรือแนวคิดนามธรรม ใช้ลักษณนามใด?",
    options: [
      { label: "Zen", ipa: "[zɛn]" },
      { label: "Ba I", ipa: "[bɑ.i]" },
      { label: "Od", ipa: "[ɔd]" },
      { label: "Al", ipa: "[ɑl]" },
    ],
    correctIndex: 2,
    explanationEn: "Od is the classifier for inanimate objects, places, and abstract nouns.",
    explanationTh: "Od เป็นลักษณนามสำหรับสิ่งของ สถานที่ และนามธรรม",
  },
  {
    id: "c-4",
    topic: "classifiers",
    promptEn: "In a full Vreyan Noun Phrase, where does the classifier appear?",
    promptTh: "ในนามวลีเต็มของภาษาวิเรยา ลักษณนามวางอยู่ในตำแหน่งใด?",
    options: [
      { label: "1st (before Demonstrative)" },
      { label: "2nd (right before the Noun)" },
      { label: "4th (before the Numeral)" },
      { label: "5th (final slot, after the Numeral)" },
    ],
    correctIndex: 3,
    explanationEn: "5-slot order: Demonstrative + Noun + Adjective + Numeral + Classifier.",
    explanationTh: "ลำดับ 5 ช่อง: คำชี้เฉพาะ + นาม + คุณศัพท์ + จำนวนนับ + ลักษณนาม",
  },
];

export const SENTENCE_PUZZLES: SentencePuzzle[] = [
  {
    id: "s-1",
    categoryEn: "5-Slot Noun Phrase",
    categoryTh: "นามวลี 5 ตำแหน่ง",
    meaningEn: "These eight young men",
    meaningTh: "ชายหนุ่มแปดคนนี้",
    tiles: ["Mur", "Kri", "Kan", "Tay", "Zen"],
    gloss: ["these", "man", "young", "eight", "CLF.HUM"],
    noteEn: "Order: Demonstrative (Mur) + Noun (Kri) + Adj (Kan) + Numeral (Tay) + Classifier (Zen).",
    noteTh: "ลำดับ: ชี้เฉพาะ (Mur) + นาม (Kri) + คุณศัพท์ (Kan) + จำนวน (Tay) + ลักษณนาม (Zen)",
  },
  {
    id: "s-2",
    categoryEn: "Passive Voice (-eth)",
    categoryTh: "กรรมวาจก (-eth)",
    meaningEn: "I was bitten by a snake",
    meaningTh: "ฉันถูกงูกัด",
    tiles: ["Re", "Vakh-Eth", "Xay"],
    gloss: ["1SG.COM", "bite-PASS", "snake"],
    noteEn: "Passive order is [Patient] + [Verb-eth] + [Agent].",
    noteTh: "โครงสร้างกรรมวาจก: [ผู้ถูกกระทำ] + [กริยา-eth] + [ผู้กระทำ]",
  },
  {
    id: "s-3",
    categoryEn: "Formal Blessing",
    categoryTh: "คำอำลาทางการ",
    meaningEn: "May the light be with you",
    meaningTh: "ขอให้แสงสว่างสถิตอยู่กับท่าน",
    tiles: ["I Rra", "Is", "Kha I", "El"],
    gloss: ["light", "live/be", "2SG.ROY", "with"],
    ipa: "[i.ɾɑ:.is.χɑ.i.ɛ:l]",
    noteEn: "Postposition El ('with') follows the pronoun Kha I.",
    noteTh: "ปรบท El ('กับ') วางหลังสรรพนาม Kha I",
  },
  {
    id: "s-4",
    categoryEn: "Royal Gratitude",
    categoryTh: "การขอบคุณในราชสำนัก",
    meaningEn: "I give my heart (royal register)",
    meaningTh: "ข้าพเจ้าขอมอบหัวใจให้ (ราชาศัพท์)",
    tiles: ["Rre", "A Zu", "Od", "Lo-Bikh"],
    gloss: ["1SG.ROY", "heart", "CLF.INAN", "PRS-give"],
    noteEn: "Royal Rre + inanimate classifier Od + present prefix Lo- on Bikh ('give').",
    noteTh: "ใช้ Rre (ราชาศัพท์) + ลักษณนาม Od + ปัจจุบันกาล Lo- หน้า Bikh (ให้)",
  },
  {
    id: "s-5",
    categoryEn: "Numeral Classifier",
    categoryTh: "ลักษณนามมนุษย์",
    meaningEn: "One person",
    meaningTh: "คนหนึ่งคน",
    tiles: ["Zan", "Ix", "Zen"],
    gloss: ["person", "one", "CLF.HUM"],
    noteEn: "Noun (Zan) + Numeral (Ix) + Humanoid Classifier (Zen).",
    noteTh: "นาม (Zan) + จำนวนนับ (Ix) + ลักษณนามมนุษย์ (Zen)",
  },
  {
    id: "s-6",
    categoryEn: "Historical Passive",
    categoryTh: "ประโยคกรรมวาจกอดีตกาล",
    meaningEn: "Lausier was named under the Order of Veritea",
    meaningTh: "โลซิเอร์ได้รับการขนานนามภายใต้ภาคีเวริเทีย",
    tiles: ["Law Serr", "Od", "Tay Vas Trra", "I-Thi Es-Jo-Eth"],
    gloss: ["Lausier", "CLF.INAN", "Order.of.Veritea", "PST-name-VBLZ-PASS"],
    noteEn: "Shows stacked morphology: Past I- + noun root Thi Es + verbalizer -Jo + passive -Eth.",
    noteTh: "แสดงการซ้อนหน่วยคำ: อดีต I- + รากนาม Thi Es + กริยา -Jo + กรรมวาจก -Eth",
  },
];
