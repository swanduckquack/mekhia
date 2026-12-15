import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Noto_Sans,
  Noto_Serif_Thai,
  Sarabun,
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

const thaiSerif = Noto_Serif_Thai({
  subsets: ["thai", "latin"],
  variable: "--font-thai-serif",
  weight: ["400", "500", "600", "700"],
});

const thaiBody = Sarabun({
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
  title: "The Lausier Compendium",
  description:
    "The Lausier Compendium — Vreyan lexicon, Mekhia abugida scriptorium, grammar, and archives of the Kingdom of Meres.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${grotesk.variable} ${thaiSerif.variable} ${thaiBody.variable} ${jetbrains.variable} ${notoIpa.variable}`}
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
