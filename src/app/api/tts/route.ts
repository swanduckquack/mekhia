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

  const hasAzure = Boolean(process.env.AZURE_SPEECH_KEY?.trim());
  const hasGoogle = Boolean(process.env.GOOGLE_TTS_API_KEY?.trim());

  if (!hasAzure && !hasGoogle) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "TTS provider not configured. Set AZURE_SPEECH_KEY (+ AZURE_SPEECH_REGION) or GOOGLE_TTS_API_KEY.",
      },
      { status: 503 }
    );
  }

  const provider = hasAzure ? "azure" : "google";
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
    const audioBytes = hasAzure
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
