"use client";

/**
 * Browser SpeechSynthesis fallback when cloud TTS (/api/tts) is unavailable.
 * Avoids importing `mespeak` (whose legacy Latin-1 ESpeak.js fails Turbopack UTF-8 parsing).
 */
export async function synthesizeVreyanIpaBlobUrl(
  ipa: string
): Promise<string | null> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const cleaned = ipa.replace(/[\[\]/]/g, "").trim();
  if (!cleaned) return null;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis errors
  }
  return null;
}
