import { NextRequest, NextResponse } from "next/server";

// In-memory server cache so repeated requests never re-bill the TTS API
const MAX_CACHE_ENTRIES = 500;
const audioCache = new Map<string, Uint8Array>();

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
 * ElevenLabs eleven_flash_v2 is English-trained and expects clean IPA
 * without syllable dots, wrapped per-word (not across multi-word strings),
 * with high stability so short 1-word clips don't hallucinate extra noise.
 */
function buildElevenLabsSsml(ipa: string, fallbackText: string): string {
  const cleanedIpa = ipa
    .replace(/\./g, "")
    .replace(/χ/g, "x")
    .replace(/ɾ/g, "r");

  const ipaWords = cleanedIpa.split(/\s+/).filter(Boolean);
  const textWords = fallbackText.split(/\s+/).filter(Boolean);

  if (ipaWords.length === 1) {
    return `<phoneme alphabet="ipa" ph="${escapeXml(ipaWords[0])}">${escapeXml(
      fallbackText
    )}</phoneme>.`;
  }

  return (
    ipaWords
      .map((ph, idx) => {
        const word = textWords[idx] ?? ph;
        return `<phoneme alphabet="ipa" ph="${escapeXml(ph)}">${escapeXml(
          word
        )}</phoneme>`;
      })
      .join(" ") + "."
  );
}

async function synthesizeWithElevenLabs(
  ipa: string,
  fallbackText: string
): Promise<Uint8Array> {
  const apiKey = process.env.ELEVENLABS_API_KEY!;
  // Built-in premade voice "Sarah" (available on all free accounts); override via ELEVENLABS_VOICE_ID
  const voiceId = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";
  // eleven_flash_v2 supports <phoneme alphabet="ipa"> SSML and uses 0.5 credits/char
  const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_flash_v2";

  const text = buildElevenLabsSsml(ipa, fallbackText);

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
        voice_settings: {
          stability: 0.9,
          similarity_boost: 0.8,
          style: 0,
          speed: 0.88,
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

  const provider = hasElevenLabs
    ? "elevenlabs-v2"
    : hasAzure
    ? "azure"
    : "google";
  const cacheKey = `${provider}:${ipa}`;
  const cached = audioCache.get(cacheKey);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        "X-TTS-Cache": "HIT",
      },
    });
  }

  try {
    const audioBytes = hasElevenLabs
      ? await synthesizeWithElevenLabs(ipa, fallbackText)
      : hasAzure
      ? await synthesizeWithAzure(ipa, fallbackText)
      : await synthesizeWithGoogle(ipa, fallbackText);

    setCachedAudio(cacheKey, audioBytes);

    return new NextResponse(Buffer.from(audioBytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        "X-TTS-Cache": "MISS",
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
