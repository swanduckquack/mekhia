import type { Metadata } from "next";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Lausier Compendium",
  description:
    "The Lausier Compendium — Vreyan lexicon, Mekhia abugida scriptorium, grammar, and archives of the Kingdom of Meres.",
};

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700",
    "family=Space+Grotesk:wght@400;500;600;700",
    "family=JetBrains+Mono:wght@400;500;600",
    "family=Noto+Sans:wght@400;500;600",
    "family=Noto+Serif+Thai:wght@400;500;600;700",
    "family=Sarabun:wght@400;500;600;700",
    "display=swap",
  ].join("&");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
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
