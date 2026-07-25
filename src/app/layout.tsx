import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { siteConfig } from "@/data/portfolio";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const description =
  "Senior frontend engineer with six years inside product teams, specialising in Shopify. Pixel-perfect, performant, accessible storefronts for international brands, and React platforms built to last.";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.title}`,
  description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  keywords: [
    "senior frontend engineer",
    "shopify developer",
    "shopify liquid",
    "e-commerce frontend",
    "react",
    "next.js",
    "typescript",
    "graphql",
    "web accessibility",
    "abdelhameed hassan",
  ],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.title}`,
    description,
    type: "website",
    locale: "en_GB",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0d10",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <a
          href="#main"
          className="text-label sr-only bg-elevated-2 px-5 py-3 text-fg uppercase focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-70 focus:rounded-full"
        >
          Skip to content
        </a>
        <SmoothScroll />
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
