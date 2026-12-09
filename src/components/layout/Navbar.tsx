"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Menu,
  ScrollText,
  Sparkles,
  Users,
  X,
  BookMarked,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/dictionary", label: "Dictionary", icon: BookOpen },
  { href: "/characters", label: "Characters", icon: Users },
  { href: "/map", label: "World Map", icon: Compass },
  { href: "/history", label: "History & Lore", icon: ScrollText },
  { href: "/grammar", label: "Grammar", icon: BookMarked },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gold/15 bg-obsidian/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-obsidian-panel shadow-[0_0_18px_rgba(212,175,55,0.16)] transition-colors group-hover:border-gold">
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5 text-gold transition-transform duration-500 group-hover:rotate-45"
              fill="none"
            >
              <circle
                cx="16"
                cy="16"
                r="11"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <path
                d="M16 4 L18.8 13.2 L28 16 L18.8 18.8 L16 28 L13.2 18.8 L4 16 L13.2 13.2 Z"
                stroke="currentColor"
                strokeWidth="1.2"
                fill="currentColor"
                fillOpacity="0.18"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-semibold tracking-[0.22em] text-parchment group-hover:text-gold-soft transition-colors">
              VREYAN
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-celestial/80">
              Continent of Lausier
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "text-gold-soft bg-gold/10"
                    : "text-parchment-muted hover:text-parchment hover:bg-white/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5 opacity-80" />
                <span>{label}</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-gold/20 bg-obsidian-panel p-2 text-parchment hover:border-gold/50 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-gold/15 bg-obsidian-panel/95 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col space-y-1 px-4 py-3" aria-label="Mobile">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                    isActive
                      ? "bg-gold/15 text-gold-soft border border-gold/25"
                      : "text-parchment-muted hover:bg-white/5 hover:text-parchment"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
