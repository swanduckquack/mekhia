"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Feather, Menu, PenTool, Type, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, scriptStyle, cycleScriptStyle } = useLocale();
  const copy = getUiCopy(locale);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { num: "00", href: "/", label: copy.nav.home },
    { num: "01", href: "/dictionary", label: copy.nav.dictionary },
    { num: "02", href: "/grammar", label: copy.nav.grammar },
    { num: "03", href: "/characters", label: copy.nav.characters },
    { num: "04", href: "/map", label: copy.nav.map },
    { num: "05", href: "/history", label: copy.nav.history },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ink/20 bg-bone">
      <div className="mx-auto flex h-14 max-w-[1440px] items-stretch justify-between">
        {/* Brand Masthead */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 border-r border-ink/15 px-4 sm:px-6 transition-colors hover:bg-paper"
        >
          {/* Vermilion Wax Seal Square */}
          <span className="flex h-6 w-6 items-center justify-center bg-vermilion font-mono text-[10px] font-bold tracking-tighter text-bone transition-transform group-hover:scale-95">
            VR
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-lg font-bold tracking-[0.16em] text-ink uppercase">
              VREYAN
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
              {copy.brandSubtitle}
            </span>
          </div>
        </Link>

        {/* Desktop Numbered Index Links */}
        <nav
          className="hidden lg:flex flex-1 items-stretch justify-center divide-x divide-ink/10"
          aria-label="Primary"
        >
          {navItems.map(({ num, href, label }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 px-5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "bg-forest text-bone"
                    : "text-ink-soft hover:bg-paper hover:text-ink"
                }`}
              >
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? "text-vermilion" : "text-ink-muted"
                  }`}
                >
                  {num}
                </span>
                <span>{label}</span>
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-vermilion" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Mekhia Style Toggle + EN / TH Toggle + Mobile Trigger */}
        <div className="flex items-stretch border-l border-ink/15">
          {/* 1-click 3-mode Mekhia Script Style Toggle: Handwritten Italic -> Handwritten -> Modern Crisp */}
          <button
            type="button"
            onClick={cycleScriptStyle}
            title={
              scriptStyle === "handwritten-italic"
                ? locale === "th"
                  ? "อักษรเมเคีย: ลายมือเอียง (คลิกเพื่อสลับ)"
                  : "Mekhia: Handwritten Italic (click to cycle)"
                : scriptStyle === "handwritten"
                ? locale === "th"
                  ? "อักษรเมเคีย: ลายมือตรง (คลิกเพื่อสลับ)"
                  : "Mekhia: Handwritten Upright (click to cycle)"
                : locale === "th"
                ? "อักษรเมเคีย: ทรงโมเดิร์นคมชัด (คลิกเพื่อสลับ)"
                : "Mekhia: Modern Crisp Vector (click to cycle)"
            }
            aria-label={`Mekhia script style: ${scriptStyle}. Click to switch.`}
            className="flex items-center justify-center border-r border-ink/15 px-3.5 text-ink transition-colors hover:bg-paper hover:text-vermilion"
          >
            {scriptStyle === "handwritten-italic" ? (
              <Feather className="h-4 w-4" />
            ) : scriptStyle === "handwritten" ? (
              <PenTool className="h-4 w-4" />
            ) : (
              <Type className="h-4 w-4" />
            )}
          </button>

          <div
            className="flex items-stretch divide-x divide-ink/15 font-mono text-[11px] font-semibold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`px-3.5 transition-colors ${
                locale === "en"
                  ? "bg-vermilion text-bone"
                  : "bg-bone text-ink-muted hover:bg-paper hover:text-ink"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("th")}
              aria-pressed={locale === "th"}
              className={`px-3.5 transition-colors ${
                locale === "th"
                  ? "bg-vermilion text-bone"
                  : "bg-bone text-ink-muted hover:bg-paper hover:text-ink"
              }`}
            >
              TH
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex items-center justify-center border-l border-ink/15 px-4 text-ink hover:bg-paper lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-ink/20 bg-bone lg:hidden"
          aria-label="Mobile"
        >
          <ul className="divide-y divide-ink/12">
            {navItems.map(({ num, href, label }) => {
              const isActive =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] ${
                      isActive
                        ? "bg-ink text-bone"
                        : "text-ink hover:bg-paper"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[11px] ${
                          isActive ? "text-vermilion" : "text-ink-muted"
                        }`}
                      >
                        {num}
                      </span>
                      <span>{label}</span>
                    </span>
                    {isActive && (
                      <span className="h-2 w-2 bg-vermilion" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
