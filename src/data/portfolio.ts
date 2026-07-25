// ─────────────────────────────────────────────────────────────
//  CONTENT — Abdelhameed Hassan
//  Spatial edition. Five stations. Radically minimal on purpose:
//  a station holding one well-set statement reads as space;
//  a station holding a paragraph destroys it.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Abdelhameed Hassan",
  role: "Senior Frontend Engineer",
  email: "abdelhameed.hs0@gmail.com",
  github: "https://github.com/Abdelhameed-Hassan-Aries",
  linkedin: "https://www.linkedin.com/in/abdelhameed-hassan/?locale=en_US",
  base: "Cairo · Remote",
} as const;

export const arrival = {
  line: "Six years shaping fast, accessible storefronts and product interfaces in React, TypeScript and Shopify.",
  figures: [
    { value: "6+", label: "Years" },
    { value: "5", label: "Teams" },
    { value: "20+", label: "Technologies" },
  ],
} as const;

export const craft = {
  primary: ["React", "Next.js", "TypeScript", "Shopify Liquid"],
  secondary: [
    "Theme Architecture",
    "Metafields",
    "Checkout",
    "GraphQL",
    "Design Systems",
    "Core Web Vitals",
    "WCAG",
    "Node.js",
  ],
} as const;

export const work = [
  {
    id: "storefronts",
    title: "Storefronts",
    org: "Tante-e",
    line: "Theme architecture, Metafield-driven content and checkout customisation for international brands.",
  },
  {
    id: "platform",
    title: "Meeting platform",
    org: "adam.ai",
    line: "Set the GraphQL paradigm, rebuilt the design system, shipped in-meeting transcription.",
  },
  {
    id: "editor",
    title: "Editor extension",
    org: "NOMO",
    line: "A SlateJS rich-text editor inside Gmail, published on the Chrome Web Store.",
  },
] as const;

export const path = [
  { role: "Senior Frontend Engineer", org: "Tante-e", years: "2024 —" },
  { role: "Senior Frontend Engineer", org: "adam.ai", years: "2022 — 2024" },
  { role: "Frontend Engineer", org: "NOMO", years: "2022" },
  { role: "Frontend Engineer", org: "WeXcute", years: "2021 — 2022" },
  { role: "Software Engineer", org: "BaddelOnline", years: "2020 — 2021" },
] as const;

export const pathNote = "Started in mechatronics, close to the hardware.";

export const signal = {
  line: "Open to senior frontend and Shopify engineering work.",
} as const;

export const stations = [
  { id: "arrival", index: "01", label: "Arrival" },
  { id: "craft", index: "02", label: "Craft" },
  { id: "work", index: "03", label: "Work" },
  { id: "path", index: "04", label: "Path" },
  { id: "signal", index: "05", label: "Signal" },
] as const;

export type StationId = (typeof stations)[number]["id"];
