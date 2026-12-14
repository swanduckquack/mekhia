"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "th";
export type MekhiaScriptStyle =
  | "handwritten-italic"
  | "handwritten"
  | "modern";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  scriptStyle: MekhiaScriptStyle;
  setScriptStyle: (next: MekhiaScriptStyle) => void;
  cycleScriptStyle: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
  scriptStyle: "handwritten-italic",
  setScriptStyle: () => {},
  cycleScriptStyle: () => {},
});

const LOCALE_STORAGE_KEY = "vreyan-lausier-locale";
const STYLE_STORAGE_KEY = "vreyan-mekhia-style";

const STYLE_ORDER: MekhiaScriptStyle[] = [
  "handwritten-italic",
  "handwritten",
  "modern",
];

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [scriptStyle, setScriptStyleState] =
    useState<MekhiaScriptStyle>("handwritten-italic");

  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "th" || savedLocale === "en") {
        setLocaleState(savedLocale);
      }
      const savedStyle = window.localStorage.getItem(STYLE_STORAGE_KEY);
      if (
        savedStyle === "handwritten-italic" ||
        savedStyle === "handwritten" ||
        savedStyle === "modern"
      ) {
        setScriptStyleState(savedStyle);
      }
    } catch {
      // localStorage unavailable
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLocale = () => {
    setLocale(locale === "en" ? "th" : "en");
  };

  const setScriptStyle = (next: MekhiaScriptStyle) => {
    setScriptStyleState(next);
    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const cycleScriptStyle = () => {
    const idx = STYLE_ORDER.indexOf(scriptStyle);
    const next = STYLE_ORDER[(idx + 1) % STYLE_ORDER.length];
    setScriptStyle(next);
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        scriptStyle,
        setScriptStyle,
        cycleScriptStyle,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
