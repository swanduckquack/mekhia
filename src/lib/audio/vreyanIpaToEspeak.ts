/**
 * Converts Vreyan IPA transcriptions (e.g. "[ɑ.zu.bi:χ]", "[vi.rɛ:.jɑ]")
 * into exact eSpeak phoneme notation ("[[...]]") tuned for the German (de)
 * phoneme table, which natively supports /χ/ (kh), trilled /r/ (rr), tapped /ɾ/,
 * /ð/ (th), /ʒ/ (j), /ʃ/ (sh), /ŋ/ (ng), and vowel length (:).
 */
export function vreyanIpaToEspeak(rawIpa: string): string {
  const cleaned = rawIpa
    .trim()
    .replace(/^[\[/]+|[\]/]+$/g, "")
    .replace(/ː/g, ":")
    .trim();

  if (!cleaned) return "";

  const words = cleaned.split(/\s+/).filter(Boolean);
  const convertedWords = words.map((word) => {
    // Strip syllable dots inside a word so eSpeak flows naturally across syllables
    const s = word.replace(/\./g, "");
    let out = "";
    let i = 0;

    while (i < s.length) {
      const two = s.slice(i, i + 2);

      // Diphthongs (longest match first)
      if (two === "eɪ" || two === "ei") {
        out += "eI";
        i += 2;
        continue;
      }
      if (two === "oʊ" || two === "ou") {
        out += "oU";
        i += 2;
        continue;
      }
      if (two === "ɑu" || two === "au" || two === "aʊ") {
        out += "aU";
        i += 2;
        continue;
      }
      if (two === "ɑi" || two === "ai" || two === "aɪ") {
        out += "aI";
        i += 2;
        continue;
      }
      if (two === "ks") {
        out += "ks";
        i += 2;
        continue;
      }

      const ch = s[i];
      switch (ch) {
        // Vowels
        case "ɑ":
        case "a":
          out += "a";
          break;
        case "ɛ":
        case "e":
          out += "E";
          break;
        case "ɔ":
        case "o":
          out += "O";
          break;
        case "i":
        case "ɪ":
          out += "i";
          break;
        case "u":
        case "ʊ":
          out += "u";
          break;
        case "ə":
          out += "@";
          break;
        case ":":
          out += ":";
          break;

        // Consonants
        case "χ":
        case "x":
          out += "x";
          break;
        case "ð":
          out += "D";
          break;
        case "θ":
          out += "T";
          break;
        case "ʃ":
          out += "S";
          break;
        case "ʒ":
          out += "Z";
          break;
        case "ŋ":
          out += "N";
          break;
        case "ɾ":
          out += "r";
          break;
        case "r":
          out += "R";
          break;
        case "j":
        case "y":
          out += "j";
          break;
        case "w":
          out += "w";
          break;

        // Direct 1:1 IPA consonants
        case "p":
        case "b":
        case "t":
        case "d":
        case "k":
        case "g":
        case "m":
        case "n":
        case "f":
        case "v":
        case "s":
        case "z":
        case "h":
        case "l":
          out += ch;
          break;

        default:
          // Ignore unknown punctuation/diacritics
          break;
      }
      i += 1;
    }

    return out;
  });

  const joined = convertedWords.filter(Boolean).join(" ");
  return joined ? `[[${joined}]]` : "";
}
