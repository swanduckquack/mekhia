import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Sans_Thai,
  JetBrains_Mono,
  Noto_Sans,
  Space_Grotesk,
} from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  weight: ["400", "500", "600", "700"],
});

const thaiFont = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  variable: "--font-thai",
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600"],
});

const notoIpa = Noto_Sans({
  subsets: ["latin", "latin-ext", "greek"],
  variable: "--font-ipa",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Vreyan & the Continent of Lausier",
  description:
    "Editorial linguistic archive, Mekhia scriptorium, and worldbuilding codex for Vreyan — Tongue of the Kingdom of Meres on the Continent of Lausier.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${grotesk.variable} ${thaiFont.variable} ${jetbrains.variable} ${notoIpa.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-bone text-ink antialiased selection:bg-vermilion selection:text-bone paper-grain">
        <LocaleProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
