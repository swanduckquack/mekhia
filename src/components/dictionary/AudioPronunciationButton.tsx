"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, RotateCw, Volume2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";
import { synthesizeVreyanIpaBlobUrl } from "@/lib/audio/espeakPlayer";

type VoiceGender = "male" | "female";

const VOICE_STORAGE_KEY = "lausier-tts-voice";
// Client-side cache of synthesized blob URLs so replays are instant (0ms)
const clientAudioCache = new Map<string, string>();

interface AudioPronunciationButtonProps {
  audioUrl: string | null;
  headword: string;
  ipa?: string;
  /** Manual voice respelling (sheet column tts_text) */
  ttsText?: string | null;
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
  ttsText,
  variant = "light",
}: AudioPronunciationButtonProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const copy = getUiCopy(locale);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voice, setVoice] = useState<VoiceGender>("male");
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "error">(
    "idle"
  );

  const canPlay = Boolean(audioUrl) || hasUsableIpa(ipa);

  // Restore saved voice preference
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
      if (saved === "male" || saved === "female") {
        setVoice(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSelectVoice = (next: VoiceGender, e: React.MouseEvent) => {
    e.stopPropagation();
    setVoice(next);
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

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

  const fetchAndPlay = async (forceRefresh: boolean) => {
    if (!canPlay || status === "loading") return;

    // 1. Custom human recording URL from Google Sheets takes priority
    if (audioUrl) {
      playUrl(audioUrl);
      return;
    }

    if (!ipa) return;

    const cacheKey = `multi-v11|${voice}|${ipa}|${headword}|${ttsText ?? ""}`;
    if (!forceRefresh) {
      const cached = clientAudioCache.get(cacheKey);
      if (cached) {
        playUrl(cached);
        return;
      }
    }

    // 2. Try neural /api/tts (ElevenLabs multilingual v2 / Azure / Google)
    setStatus("loading");
    try {
      const res = await fetch(
        `/api/tts?ipa=${encodeURIComponent(ipa)}&text=${encodeURIComponent(
          headword
        )}&voice=${voice}&v=11${
          ttsText ? `&say=${encodeURIComponent(ttsText)}` : ""
        }${forceRefresh ? `&refresh=1&t=${Date.now()}` : ""}`,
        forceRefresh ? { cache: "no-store" } : undefined
      );
      if (res.ok) {
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        clientAudioCache.set(cacheKey, blobUrl);
        playUrl(blobUrl);
        return;
      }

      // 3. Fallback to client-side eSpeak if no cloud TTS key is configured
      const fallbackUrl = await synthesizeVreyanIpaBlobUrl(ipa);
      if (fallbackUrl) {
        clientAudioCache.set(cacheKey, fallbackUrl);
        playUrl(fallbackUrl);
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void fetchAndPlay(false);
  };

  const handleReroll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canPlay || status === "loading") return;
    const voiceLabel = isTh
      ? voice === "female"
        ? "เสียงหญิง"
        : "เสียงชาย"
      : voice === "female"
      ? "FEMALE"
      : "MALE";
    const msg = isTh
      ? `สุ่มสร้าง${voiceLabel}ใหม่สำหรับ "${headword}" ใช่ไหม?\n(ระบบจะบันทึกทับ${voiceLabel}เดิมเท่านั้น)`
      : `Reroll the ${voiceLabel} voice for "${headword}"?\n(Only the saved ${voiceLabel.toLowerCase()} audio will be overwritten.)`;
    if (!window.confirm(msg)) return;
    void fetchAndPlay(true);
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
      : copy.dictionary.listen;

  return (
    <div className="inline-flex items-stretch">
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
          !canPlay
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

      {/* Compact Male / Female Voice Selector */}
      {canPlay && !audioUrl && (
        <div
          role="group"
          aria-label={isTh ? "เลือกเสียงผู้บรรยาย" : "Voice gender"}
          className={`inline-flex border-y border-r font-mono text-[10px] font-semibold uppercase ${
            isDark
              ? "border-bone/30 divide-x divide-bone/20"
              : "border-ink divide-x divide-ink/20"
          }`}
        >
          <button
            type="button"
            onClick={(e) => handleSelectVoice("male", e)}
            aria-pressed={voice === "male"}
            title={isTh ? "เสียงชาย" : "Male voice"}
            className={`px-2 py-1 transition-colors cursor-pointer ${
              voice === "male"
                ? isDark
                  ? "bg-bone text-ink"
                  : "bg-forest text-bone"
                : isDark
                ? "text-bone/65 hover:text-bone"
                : "bg-paper/60 text-ink-muted hover:text-ink"
            }`}
          >
            {isTh ? "ช" : "M"}
          </button>
          <button
            type="button"
            onClick={(e) => handleSelectVoice("female", e)}
            aria-pressed={voice === "female"}
            title={isTh ? "เสียงหญิง" : "Female voice"}
            className={`px-2 py-1 transition-colors cursor-pointer ${
              voice === "female"
                ? isDark
                  ? "bg-bone text-ink"
                  : "bg-forest text-bone"
                : isDark
                ? "text-bone/65 hover:text-bone"
                : "bg-paper/60 text-ink-muted hover:text-ink"
            }`}
          >
            {isTh ? "ญ" : "F"}
          </button>
          <button
            type="button"
            onClick={handleReroll}
            disabled={status === "loading"}
            aria-label={isTh ? "สุ่มสร้างเสียงใหม่" : "Reroll voice take"}
            title={
              isTh
                ? "สุ่มสร้างเสียงใหม่และบันทึกทับ"
                : "Reroll voice take (saves new version)"
            }
            className={`px-2 py-1 transition-colors cursor-pointer disabled:opacity-40 ${
              isDark
                ? "text-bone/65 hover:bg-bone/15 hover:text-bone"
                : "bg-paper/60 text-ink-muted hover:bg-paper hover:text-vermilion"
            }`}
          >
            <RotateCw
              className={`h-3 w-3 ${status === "loading" ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      )}
    </div>
  );
}
