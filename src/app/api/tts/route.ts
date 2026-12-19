import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";

// In-memory server cache (Layer 1) — backed by permanent Supabase Storage (Layer 2)
const MAX_CACHE_ENTRIES = 500;
const audioCache = new Map<string, Uint8Array>();

function getSupabaseStorageConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_TTS_BUCKET?.trim() || "tts-cache";
  if (!url || !serviceKey) return null;
  return { url, serviceKey, bucket };
}

function buildStorageObjectPath(
  provider: string,
  voiceGender: string,
  voiceId: string,
  ipa: string
): string {
  const digest = createHash("sha256")
    .update(`${provider}|${voiceGender}|${voiceId}|${ipa}`)
    .digest("hex")
    .slice(0, 20);
  return `${voiceGender}/${digest}.mp3`;
}

async function readFromSupabaseCache(
  objectPath: string
): Promise<Uint8Array | null> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `${cfg.url}/storage/v1/object/${encodeURIComponent(cfg.bucket)}/${objectPath}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cfg.serviceKey}`,
          apikey: cfg.serviceKey,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function writeToSupabaseCache(
  objectPath: string,
  audioBytes: Uint8Array
): Promise<void> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return;
  try {
    const res = await fetch(
      `${cfg.url}/storage/v1/object/${encodeURIComponent(cfg.bucket)}/${objectPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.serviceKey}`,
          apikey: cfg.serviceKey,
          "Content-Type": "audio/mpeg",
          "x-upsert": "true",
        },
        body: Buffer.from(audioBytes),
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      console.warn(
        `[/api/tts] Supabase cache upload failed (${res.status}): ${err.slice(0, 160)}`
      );
    }
  } catch (err) {
    console.warn("[/api/tts] Supabase cache upload error:", err);
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Normalize Vreyan IPA for SSML <phoneme alphabet="ipa" ph="...">:
 * - Strip square brackets [ ... ] and slashes / ... /
 * - Convert ASCII colon ":" to true IPA length mark "ː" (U+02D0)
 */
function normalizeIpaForSsml(rawIpa: string): string {
  return rawIpa
    .trim()
    .replace(/^[\[/]+|[\]/]+$/g, "")
    .replace(/:/g, "ː")
    .replace(/\s+/g, " ")
    .trim();
}

function setCachedAudio(key: string, data: Uint8Array) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, data);
}

async function synthesizeWithAzure(
  ipa: string,
  fallbackText: string
): Promise<Uint8Array> {
  const key = process.env.AZURE_SPEECH_KEY!;
  const region = process.env.AZURE_SPEECH_REGION || "eastus";
  // Multilingual neural voice handles /χ/, /r/, /ɾ/, /ð/, /ʒ/ cleanly
  const voice =
    process.env.AZURE_SPEECH_VOICE || "de-DE-SeraphinaMultilingualNeural";
  const langMatch = voice.match(/^([a-z]{2}-[A-Z]{2})/);
  const xmlLang = langMatch ? langMatch[1] : "de-DE";

  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${xmlLang}"><voice name="${escapeXml(
    voice
  )}"><prosody rate="-12%"><phoneme alphabet="ipa" ph="${escapeXml(
    ipa
  )}">${escapeXml(fallbackText)}</phoneme></prosody></voice></speak>`;

  const res = await fetch(
    `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
    {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
        "User-Agent": "lausier-compendium",
      },
      body: ssml,
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Azure TTS HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  return new Uint8Array(await res.arrayBuffer());
}

async function synthesizeWithGoogle(
  ipa: string,
  fallbackText: string
): Promise<Uint8Array> {
  const apiKey = process.env.GOOGLE_TTS_API_KEY!;
  const voiceName = process.env.GOOGLE_TTS_VOICE || "en-US-Wavenet-F";
  const langMatch = voiceName.match(/^([a-z]{2}-[A-Z]{2})/);
  const languageCode = langMatch ? langMatch[1] : "en-US";

  const ssml = `<speak><prosody rate="90%"><phoneme alphabet="ipa" ph="${escapeXml(
    ipa
  )}">${escapeXml(fallbackText)}</phoneme></prosody></speak>`;

  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { ssml },
        voice: { languageCode, name: voiceName },
        audioConfig: { audioEncoding: "MP3" },
      }),
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Google TTS HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const json = (await res.json()) as { audioContent?: string };
  if (!json.audioContent) {
    throw new Error("Google TTS returned empty audioContent");
  }

  return new Uint8Array(Buffer.from(json.audioContent, "base64"));
}

/**
 * Converts Vreyan IPA into clean Latin/Spanish-style phonetic respelling
 * for ElevenLabs eleven_multilingual_v2 (which has pure Latin vowels,
 * trilled rr vs tapped r, and Castilian jota /χ/).
 */
function vreyanIpaToMultilingualText(ipa: string): string {
  const words = ipa
    .replace(/ː/g, ":")
    .split(/\s+/)
    .filter(Boolean);

  const spelledWords = words.map((word) => {
    const syllables = word
      .split(".")
      .filter(Boolean)
      .map((syl) => {
        let out = "";
        let i = 0;
        while (i < syl.length) {
          const two = syl.slice(i, i + 2);
          if (two === "eɪ") {
            out += "ey"; // "ey" -> /eɪ/ (avoids German "ei" = /aɪ/ "eye")
            i += 2;
            continue;
          }
          if (two === "oʊ") {
            out += "oh"; // Hard "oh" (/oʊ/, as in "boat")
            i += 2;
            continue;
          }
          const ch = syl[i];
          switch (ch) {
            case "ɑ":
            case "a":
              out += "a";
              break;
            case "ɛ":
            case "e":
              out += "e";
              break;
            case "ɔ":
            case "o":
              out += "o";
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
              out += "a";
              break;
            case ":": {
              // Vreyan long vowel = stressed syllable. Mark it with a Spanish-style
              // acute accent (tiú, rá) so the voice stresses the right syllable,
              // instead of doubling the vowel ("tiuu") which it ignores.
              const ACUTE: Record<string, string> = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
              const idx = out.search(/[aeiou][^aeiou]*$/);
              if (idx >= 0) {
                out = out.slice(0, idx) + ACUTE[out[idx]] + out.slice(idx + 1);
              }
              break;
            }
            case "χ":
            case "x":
              out += "kh"; // Guttural /χ/ (avoids "ch" being read as French "sh" or English "ch")
              break;
            case "r":
              out += "rr"; // Trilled /r/
              break;
            case "ɾ":
              out += "r"; // Single tap /ɾ/
              break;
            case "ð":
            case "θ":
              out += "th";
              break;
            case "ʃ":
              out += "sh";
              break;
            case "ʒ":
            case "y": {
              // French soft /ʒ/: "g" before e/i vowels, "ge" before a/o/u or end-of-syllable
              const next = syl[i + 1] ?? "";
              out += /^[ɛeiɪ]/.test(next) ? "g" : "ge";
              break;
            }
            case "ŋ":
              out += "ng";
              break;
            case "j":
              out += "y";
              break;
            default:
              if (/[a-z]/i.test(ch)) out += ch;
              break;
          }
          i += 1;
        }
        return out;
      })
      .filter(Boolean);

    // Join syllables seamlessly EXCEPT when two vowels meet across a boundary
    // (e.g. χɑ.i -> "cha i", not "chai"!).
    return syllables.reduce((acc, syl) => {
      if (!acc) return syl;
      const vowelHiatus = /[aeiouáéíóú]$/i.test(acc) && /^[aeiouáéíóú]/i.test(syl);
      return vowelHiatus ? `${acc} ${syl}` : `${acc}${syl}`;
    }, "");
  });

  return spelledWords.filter(Boolean).join(" ") + ".";
}

type VoiceGender = "male" | "female";

function envNumber(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  const n = raw ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

async function synthesizeWithElevenLabs(
  ipa: string,
  fallbackText: string,
  voiceGender: VoiceGender,
  sayText: string,
  seed?: number
): Promise<Uint8Array> {
  const apiKey = process.env.ELEVENLABS_API_KEY!;
  // Supports separate Male & Female Voice IDs; falls back to ELEVENLABS_VOICE_ID or built-in George / Lily
  const voiceId =
    voiceGender === "female"
      ? process.env.ELEVENLABS_VOICE_ID_FEMALE?.trim() ||
        process.env.ELEVENLABS_VOICE_ID?.trim() ||
        "pFZP5JQG7iQjIQuC4Bku"
      : process.env.ELEVENLABS_VOICE_ID_MALE?.trim() ||
        process.env.ELEVENLABS_VOICE_ID?.trim() ||
        "JBFqnCBsd6RMkjVDRZzb";
  // eleven_multilingual_v2 produces rich, natural human speech on Latin/German phonetic respelling
  const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";

  // Manual respelling from the sheet (tts_text) always wins over the auto IPA respelling
  const text = sayText
    ? /[.!?]$/.test(sayText) ? sayText : `${sayText}.`
    : vreyanIpaToMultilingualText(ipa) || `${fallbackText}.`;
  const g = voiceGender === "female" ? "FEMALE" : "MALE";

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
      voiceId
    )}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        ...(seed !== undefined ? { seed } : {}),
        // All tunable via env, per gender (e.g. ELEVENLABS_STABILITY_MALE) or shared
        voice_settings: {
          stability: envNumber(`ELEVENLABS_STABILITY_${g}`, envNumber("ELEVENLABS_STABILITY", 0.75)),
          similarity_boost: envNumber(`ELEVENLABS_SIMILARITY_${g}`, envNumber("ELEVENLABS_SIMILARITY", 0.78)),
          style: envNumber(`ELEVENLABS_STYLE_${g}`, envNumber("ELEVENLABS_STYLE", 0.15)),
          speed: envNumber(`ELEVENLABS_SPEED_${g}`, envNumber("ELEVENLABS_SPEED", 0.88)),
        },
      }),
      signal: AbortSignal.timeout(12000),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `ElevenLabs TTS HTTP ${res.status}: ${errText.slice(0, 200)}`
    );
  }

  return new Uint8Array(await res.arrayBuffer());
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawIpa = searchParams.get("ipa") ?? "";
  const rawText = searchParams.get("text") ?? "";
  const sayText = (searchParams.get("say") ?? "").trim().slice(0, 120);
  const forceRefresh = searchParams.get("refresh") === "1";
  const voiceGender: VoiceGender =
    searchParams.get("voice") === "female" ? "female" : "male";

  const ipa = normalizeIpaForSsml(rawIpa);
  const fallbackText = rawText.trim().slice(0, 80) || ipa;

  if (!ipa || ipa.length > 120) {
    return NextResponse.json(
      { error: "Valid IPA parameter is required (1–120 chars)." },
      { status: 400 }
    );
  }

  const hasElevenLabs = Boolean(process.env.ELEVENLABS_API_KEY?.trim());
  const hasAzure = Boolean(process.env.AZURE_SPEECH_KEY?.trim());
  const hasGoogle = Boolean(process.env.GOOGLE_TTS_API_KEY?.trim());

  if (!hasElevenLabs && !hasAzure && !hasGoogle) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "TTS provider not configured. Set ELEVENLABS_API_KEY, AZURE_SPEECH_KEY, or GOOGLE_TTS_API_KEY.",
      },
      { status: 503 }
    );
  }

  const activeVoiceId = hasElevenLabs
    ? voiceGender === "female"
      ? process.env.ELEVENLABS_VOICE_ID_FEMALE?.trim() ||
        process.env.ELEVENLABS_VOICE_ID?.trim() ||
        "pFZP5JQG7iQjIQuC4Bku"
      : process.env.ELEVENLABS_VOICE_ID_MALE?.trim() ||
        process.env.ELEVENLABS_VOICE_ID?.trim() ||
        "JBFqnCBsd6RMkjVDRZzb"
    : hasAzure
    ? process.env.AZURE_SPEECH_VOICE || "de-DE-SeraphinaMultilingualNeural"
    : process.env.GOOGLE_TTS_VOICE || "en-US-Wavenet-F";

  const provider = hasElevenLabs
    ? `elevenlabs-multi-v11-${voiceGender}`
    : hasAzure
    ? "azure"
    : "google";
  const settingsSig = hasElevenLabs
    ? ["STABILITY", "SIMILARITY", "STYLE", "SPEED"]
        .map((k) => process.env[`ELEVENLABS_${k}_${voiceGender.toUpperCase()}`] ?? process.env[`ELEVENLABS_${k}`] ?? "")
        .join(",") + `|${process.env.ELEVENLABS_MODEL_ID ?? ""}`
    : "";
  // Cache identity covers voice, settings and any manual respelling, so tweaks regenerate audio
  const cacheIpa = `${ipa}|say=${sayText}|s=${settingsSig}`;
  const cacheKey = `${provider}:${activeVoiceId}:${cacheIpa}`;

  // Layer 1: In-memory cache (0ms)
  if (!forceRefresh) {
    const memCached = audioCache.get(cacheKey);
    if (memCached) {
      return new NextResponse(Buffer.from(memCached), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
          "X-TTS-Cache": "MEMORY-HIT",
        },
      });
    }
  }

  // Layer 2: Permanent Supabase Storage cache (0 TTS credits forever)
  const storagePath = buildStorageObjectPath(
    provider,
    voiceGender,
    activeVoiceId,
    cacheIpa
  );
  if (!forceRefresh) {
    const storageCached = await readFromSupabaseCache(storagePath);
    if (storageCached) {
      setCachedAudio(cacheKey, storageCached);
      return new NextResponse(Buffer.from(storageCached), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
          "X-TTS-Cache": "SUPABASE-HIT",
        },
      });
    }
  }

  // Layer 3: Synthesize once (or reroll with a fresh random seed), then persist to Supabase + memory
  try {
    const freshSeed = forceRefresh
      ? Math.floor(Math.random() * 2_000_000_000)
      : undefined;
    const audioBytes = hasElevenLabs
      ? await synthesizeWithElevenLabs(ipa, fallbackText, voiceGender, sayText, freshSeed)
      : hasAzure
      ? await synthesizeWithAzure(ipa, fallbackText)
      : await synthesizeWithGoogle(ipa, fallbackText);

    setCachedAudio(cacheKey, audioBytes);
    await writeToSupabaseCache(storagePath, audioBytes);

    return new NextResponse(Buffer.from(audioBytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
        "X-TTS-Cache": forceRefresh ? "REFRESH" : "MISS",
      },
    });
  } catch (err) {
    console.error("[/api/tts] Synthesis failed:", err);
    return NextResponse.json(
      { error: "Failed to synthesize IPA audio." },
      { status: 502 }
    );
  }
}
