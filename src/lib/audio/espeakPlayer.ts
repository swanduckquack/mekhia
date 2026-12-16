"use client";

import { vreyanIpaToEspeak } from "@/lib/audio/vreyanIpaToEspeak";

interface MeSpeakModule {
  loadConfig: (config: unknown) => void;
  loadVoice: (voice: unknown) => void;
  speak: (
    text: string,
    options?: {
      rawdata?: "array" | "arraybuffer" | "base64" | "data-url";
      speed?: number;
      pitch?: number;
      wordgap?: number;
      amplitude?: number;
      variant?: string;
    }
  ) => number[] | ArrayBuffer | string | null;
}

let meSpeakReadyPromise: Promise<MeSpeakModule> | null = null;
const blobUrlCache = new Map<string, string>();

async function getMeSpeak(): Promise<MeSpeakModule> {
  if (!meSpeakReadyPromise) {
    meSpeakReadyPromise = (async () => {
      const [msMod, configMod, voiceMod] = await Promise.all([
        import("mespeak"),
        import("mespeak/src/mespeak_config.json"),
        import("mespeak/voices/de.json"),
      ]);
      const ms = ((msMod as { default?: MeSpeakModule }).default ??
        msMod) as MeSpeakModule;
      const config = (configMod as { default?: unknown }).default ?? configMod;
      const voice = (voiceMod as { default?: unknown }).default ?? voiceMod;
      ms.loadConfig(config);
      ms.loadVoice(voice);
      return ms;
    })();
  }
  return meSpeakReadyPromise;
}

/**
 * Lazily synthesizes a WAV Blob URL directly in the browser from Vreyan IPA.
 * Zero API keys, zero network calls, cached per IPA string.
 */
export async function synthesizeVreyanIpaBlobUrl(
  ipa: string
): Promise<string | null> {
  const phonemes = vreyanIpaToEspeak(ipa);
  if (!phonemes) return null;

  const cached = blobUrlCache.get(phonemes);
  if (cached) return cached;

  const ms = await getMeSpeak();
  const raw = ms.speak(phonemes, {
    rawdata: "arraybuffer",
    speed: 128,
    pitch: 46,
    wordgap: 4,
    amplitude: 95,
    variant: "f3",
  });

  if (!raw) return null;

  const bytes =
    raw instanceof ArrayBuffer
      ? new Uint8Array(raw)
      : Array.isArray(raw)
      ? new Uint8Array(raw)
      : null;

  if (!bytes || bytes.length === 0) return null;

  const blob = new Blob([bytes], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(phonemes, url);
  return url;
}
