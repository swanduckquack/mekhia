"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

// Client-side cache of synthesized blob URLs so replays are instant (0ms)
const clientAudioCache = new Map<string, string>();

interface AudioPronunciationButtonProps {
  audioUrl: string | null;
  headword: string;
  ipa?: string;
  /** Compact variant for dark flashcard plates */
  variant?: "light" | "dark";
}

function hasUsableIpa(ipa?: string): boolean {
  if (!ipa) return false;
  const cleaned = ipa.replace(/[\[\]/\s]/g, "");
  return cleaned.length > 0;
}

export function AudioPronunciationButton({
  audioUrl,
  headword,
  ipa,
  variant = "light",
}: AudioPronunciationButtonProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const copy = getUiCopy(locale);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "playing" | "unconfigured" | "error"
  >("idle");

  const canPlay = Boolean(audioUrl) || hasUsableIpa(ipa);

  // Stop playback if word changes
  useEffect(() => {
    setStatus("idle");
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [headword, ipa, audioUrl]);

  const playUrl = (src: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.onended = () => setStatus("idle");
    audio.onerror = () => setStatus("error");
    setStatus("playing");
    audio.play().catch(() => setStatus("error"));
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canPlay || status === "loading") return;

    // 1. Direct custom audio URL takes priority
    if (audioUrl) {
      playUrl(audioUrl);
      return;
    }

    if (!ipa) return;

    // 2. Check client-side blob cache
    const cacheKey = `${ipa}|${headword}`;
    const cachedUrl = clientAudioCache.get(cacheKey);
    if (cachedUrl) {
      playUrl(cachedUrl);
      return;
    }

    // 3. Synthesize via /api/tts (SSML IPA)
    setStatus("loading");
    try {
      const url = `/api/tts?ipa=${encodeURIComponent(ipa)}&text=${encodeURIComponent(
        headword
      )}`;
      const res = await fetch(url);
      if (res.status === 503) {
        setStatus("unconfigured");
        return;
      }
      if (!res.ok) {
        setStatus("error");
        return;
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      clientAudioCache.set(cacheKey, blobUrl);
      playUrl(blobUrl);
    } catch {
      setStatus("error");
    }
  };

  const isDark = variant === "dark";
  const buttonStyle = !canPlay
    ? "cursor-not-allowed border-ink/15 bg-paper/60 text-ink-muted/60"
    : status === "playing"
    ? "border-vermilion bg-vermilion text-bone"
    : isDark
    ? "border-bone/30 bg-transparent text-bone hover:border-bone hover:bg-bone hover:text-ink"
    : "border-ink bg-bone text-ink hover:bg-ink hover:text-bone";

  const statusText =
    status === "loading"
      ? "..."
      : status === "playing"
      ? isTh
        ? "กำลังเล่น"
        : "Playing"
      : status === "unconfigured"
      ? isTh
        ? "ต้องตั้งค่าคีย์ TTS"
        : "Set TTS Key"
      : copy.dictionary.listen;

  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        aria-disabled={!canPlay ? "true" : undefined}
        aria-label={
          !canPlay
            ? `${copy.dictionary.audioSoon} (${headword})`
            : `${copy.dictionary.listen} ${headword}`
        }
        title={
          status === "unconfigured"
            ? "Add ELEVENLABS_API_KEY, AZURE_SPEECH_KEY, or GOOGLE_TTS_API_KEY to .env.local / Vercel"
            : !canPlay
            ? copy.dictionary.audioSoon
            : `${copy.dictionary.listen}: ${headword}`
        }
        className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${buttonStyle}`}
      >
        {status === "loading" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
        <span>{statusText}</span>
      </button>
    </div>
  );
}
