// ─────────────────────────────────────────────────────────────
//  SOURCE OF TRUTH — Abdelhameed Hassan
//  Normalised so the visualisation can be derived from it.
//  Change the data → the diagram changes. Nothing is hand-drawn.
// ─────────────────────────────────────────────────────────────

export const siteConfig = {
  name: "Abdelhameed Hassan",
  title: "Senior Frontend Engineer",
  focus: "Shopify · React · TypeScript",
  email: "abdelhameed.hs0@gmail.com",
  location: "Cairo · Remote",
  github: "https://github.com/Abdelhameed-Hassan-Aries",
  linkedin: "https://www.linkedin.com/in/abdelhameed-hassan/?locale=en_US",
} as const;

/* ── Domains: the colour ramp. Colour encodes domain, nothing else. ── */

export type DomainId = "commerce" | "product" | "foundation" | "early";

export const domains: Record<
  DomainId,
  { label: string; colour: string; order: number }
> = {
  commerce: { label: "Commerce", colour: "#F2A93B", order: 0 },
  product: { label: "Product", colour: "#6FB6EE", order: 1 },
  foundation: { label: "Foundations", colour: "#A6ABB8", order: 2 },
  early: { label: "Early", colour: "#54565E", order: 3 },
};

/* ── Roles: five, sequential, real dates (YYYY-MM). ── */

export type Role = {
  id: string;
  company: string;
  title: string;
  senior: boolean;
  start: string;
  end: string | null; // null = current
};

export const roles: Role[] = [
  {
    id: "baddel",
    company: "BaddelOnline",
    title: "Software Engineer",
    senior: false,
    start: "2020-10",
    end: "2021-07",
  },
  {
    id: "wexcute",
    company: "WeXcute",
    title: "Frontend Engineer",
    senior: false,
    start: "2021-07",
    end: "2022-02",
  },
  {
    id: "nomo",
    company: "NOMO",
    title: "Frontend Engineer",
    senior: false,
    start: "2022-02",
    end: "2022-09",
  },
  {
    id: "adamai",
    company: "Adam.AI",
    title: "Senior Frontend Engineer",
    senior: true,
    start: "2022-09",
    end: "2024-10",
  },
  {
    id: "tantee",
    company: "Tante-e",
    title: "Senior Frontend Engineer",
    senior: true,
    start: "2024-11",
    end: null,
  },
];

/* ── Threads: one technology, the roles where it was actually shipped.
      Stroke weight is DERIVED from months shipped — never hand-set.   ── */

export type Thread = {
  id: string;
  label: string;
  domain: DomainId;
  roles: string[];
};

export const threads: Thread[] = [
  {
    id: "cicd",
    label: "CI/CD",
    domain: "foundation",
    roles: ["baddel", "wexcute", "nomo"],
  },
  { id: "cloud", label: "Node.js & AWS", domain: "foundation", roles: ["baddel"] },
  { id: "embedded", label: "Embedded C", domain: "early", roles: ["baddel"] },
  { id: "react", label: "React", domain: "product", roles: ["wexcute", "adamai"] },
  { id: "scss", label: "SCSS", domain: "foundation", roles: ["wexcute", "tantee"] },
  { id: "ts", label: "TypeScript", domain: "product", roles: ["nomo", "adamai"] },
  { id: "next", label: "Next.js", domain: "product", roles: ["nomo"] },
  { id: "graphql", label: "GraphQL", domain: "product", roles: ["adamai"] },
  { id: "liquid", label: "Shopify Liquid", domain: "commerce", roles: ["tantee"] },
  {
    id: "theme",
    label: "Theme Architecture",
    domain: "commerce",
    roles: ["tantee"],
  },
  { id: "metafields", label: "Metafields", domain: "commerce", roles: ["tantee"] },
  { id: "a11y", label: "Accessibility", domain: "commerce", roles: ["tantee"] },
];

/* ── Selected work: three, ≤ 20 words each. ── */

export const work = [
  {
    roleId: "tantee",
    line: "Shopify storefronts for international brands — Liquid theme architecture, Metafield-driven content, checkout customisation, WCAG compliance.",
  },
  {
    roleId: "adamai",
    line: "Meeting platform rebuild: authored the GraphQL paradigm, shipped AI transcription and summarisation into the live room.",
  },
  {
    roleId: "nomo",
    line: "SlateJS rich-text editor published to the Chrome Web Store, embedded inside Gmail compose.",
  },
] as const;
