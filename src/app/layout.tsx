import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Abdelhameed Hassan — Senior Frontend Engineer",
  description:
    "Six years of frontend engineering, drawn as data. Shopify, React and TypeScript.",
  authors: [{ name: "Abdelhameed Hassan" }],
  openGraph: {
    title: "Abdelhameed Hassan — Senior Frontend Engineer",
    description:
      "Six years of frontend engineering, drawn as data. Shopify, React and TypeScript.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
