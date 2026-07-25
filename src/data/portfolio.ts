// ─────────────────────────────────────────────────────────────
//  PORTFOLIO CONTENT — Abdelhameed Hassan
//  Editorial Depth / Soft Futurism
//
//  Positioning: a senior frontend engineer with deep Shopify and
//  e-commerce specialisation, shipping pixel-perfect, performant,
//  accessible storefronts and React platforms for international
//  brands — comfortable owning the layers beneath the interface when
//  the work calls for it.
//
//  The Mechatronics background, embedded C and board design are all
//  true and worth keeping as evidence of range, but they belong in
//  one brief mention inside the earliest role, low on the page. They
//  are not the argument this site makes.
//
//  Every fact here traces back to real experience. Copy has been
//  rewritten for tone and concision; nothing has been invented.
// ─────────────────────────────────────────────────────────────

export const siteConfig = {
  name: "Abdelhameed Hassan",
  initials: "AH",
  title: "Senior Frontend Engineer",
  email: "abdelhameed.hs0@gmail.com",
  github: "https://github.com/Abdelhameed-Hassan-Aries",
  linkedin: "https://www.linkedin.com/in/abdelhameed-hassan/?locale=en_US",
  location: "Cairo, Egypt",
  availability: "Open to remote",
  available: true,
  since: 2020,
} as const;

// ── Navigation ───────────────────────────────────────────────
export const navItems = [
  { id: "practice", index: "01", label: "Practice" },
  { id: "highlights", index: "02", label: "Highlights" },
  { id: "experience", index: "03", label: "Experience" },
  { id: "capability", index: "04", label: "Capability" },
  { id: "contact", index: "05", label: "Contact" },
] as const;

// ── Hero ─────────────────────────────────────────────────────
// `display` is rendered twice: once as real DOM type (the load
// state + the reduced-motion / no-canvas presentation) and once
// inside the WebGL scene so the glass lens can actually refract
// it. Both read from this single source.
export const heroData = {
  eyebrow: siteConfig.title,
  display: [
    { text: "Complexity,", italic: false },
    { text: "focused.", italic: true },
  ],
  /** The one <h1> on the page. Mirrors the in-scene type. */
  h1: "Abdelhameed Hassan — Senior Frontend Engineer. Complexity, focused.",
  /** Right-hand cover line, set opposite the eyebrow. */
  note: ["Shopify storefronts", "and React platforms"],
  lede: "Six years turning tangled business requirements into fast, precise interfaces — Shopify storefronts for international brands, and React platforms built to outlive their first rewrite.",
  meta: [
    { label: "Based", value: "Cairo, Egypt" },
    { label: "Currently", value: "Tante-e" },
    { label: "Since", value: "2020" },
  ],
  cta: {
    primary: { label: "How I work", href: "#practice" },
    secondary: { label: "Start a conversation", href: "#contact" },
  },
} as const;

// ── 01 · Practice ────────────────────────────────────────────
export const practiceData = {
  index: "01",
  kicker: "Practice",
  title: ["Deep in Shopify.", "Fluent in React."],
  /** Authored line breaks — the rag is set, not left to the box. */
  quote: ["Pixel-perfect is a", "measurement, not", "a compliment."],
  prose: [
    "I'm a senior frontend engineer with six years inside product teams. Most of that time has gone into two things: Shopify storefronts that hold up under real merchandising, and React platforms that stay maintainable after the third rewrite.",
    "On the commerce side that means Liquid and SCSS built to a client's design system down to the pixel, Metafield-driven content the merchandising team can actually use, and variant, filtering and checkout logic that survives a real catalogue. On the platform side it means TypeScript, GraphQL and a design system the rest of the team can build on.",
    "I'm comfortable owning the layers beneath the interface too — the data layer, the pipeline, the infrastructure — when the work calls for it. Today I lead Shopify development for international brands at Tante-e, remotely from Cairo.",
  ],
  // What the work actually consists of, front to back.
  facets: [
    {
      n: "01",
      name: "Fidelity",
      body: "Pixel-perfect Liquid and SCSS, built against a client's design system component by component.",
      where: "Tante-e",
    },
    {
      n: "02",
      name: "Content architecture",
      body: "Metafield-driven dynamic content, so store features scale without a developer in the loop.",
      where: "Tante-e",
    },
    {
      n: "03",
      name: "Commerce logic",
      body: "Advanced product filtering, variant logic and bespoke checkout customisation.",
      where: "Tante-e",
    },
    {
      n: "04",
      name: "Integration",
      body: "Google Tag Manager, Klaviyo and UserWay, integrated across storefronts.",
      where: "Tante-e",
    },
    {
      n: "05",
      name: "Performance & WCAG",
      body: "Core Web Vitals and accessibility handled as build requirements, not as a later pass.",
      where: "Tante-e",
    },
    {
      n: "06",
      name: "Platform",
      body: "React and TypeScript at scale: the GraphQL paradigm and the design system a whole product was rebuilt around.",
      where: "Adam.AI",
    },
  ],
  figures: [
    { value: "6+", label: "Years shipping" },
    { value: "5", label: "Product teams" },
    { value: "20+", label: "Technologies in production" },
  ],
} as const;

// ── 02 · Selected Highlights ─────────────────────────────────
export type DomainIconName =
  | "commerce"
  | "intelligence"
  | "editor"
  | "device"
  | "system";

export const highlightsData = {
  index: "02",
  kicker: "Selected Highlights",
  title: ["Five domains,", "one engineer."],
  standfirst:
    "A career built inside product teams rather than a portfolio of one-off demos. These are the pieces of work that still hold up.",
  domains: [
    {
      id: "shopify",
      n: "01",
      label: "Shopify & E-Commerce",
      icon: "commerce" as DomainIconName,
      company: "Tante-e",
      period: "2024 — Present",
      lede: "Leading end-to-end Shopify storefront development for international brands.",
      points: [
        "Pixel-perfect Liquid and SCSS implementations of complex client design systems",
        "Metafield-driven dynamic content, so store features scale without a developer",
        "Advanced product filtering, variant logic and bespoke checkout customisation",
        "Third-party integration: Google Tag Manager, Klaviyo, UserWay",
        "Performance work and WCAG compliance across every storefront",
      ],
    },
    {
      id: "platform",
      n: "02",
      label: "Platform & AI Features",
      icon: "intelligence" as DomainIconName,
      company: "Adam.AI",
      period: "2022 — 2024",
      lede: "Architected the GraphQL paradigm and the design system the next-generation platform was rebuilt around.",
      points: [
        "Revamped the entire internal design system with the design team",
        "Architected the company-wide GraphQL query and mutation paradigm",
        "Developed universal search: any item, anywhere in the application",
        "Shipped AI inside the live meeting room — recordings transcribed and summarised the moment a meeting ends",
        "Mentored junior engineers, led PR review, drove feature planning",
      ],
    },
    {
      id: "extension",
      n: "03",
      label: "Chrome Extension & Editor",
      icon: "editor" as DomainIconName,
      company: "NOMO",
      period: "2022",
      lede: "A fully customisable rich-text editor built from the ground up on SlateJS, living inside Gmail compose.",
      points: [
        "Published on the Chrome Web Store, integrated directly into Gmail",
        "Custom editor plugins for special commands and power-user workflows",
        "Giphy and Unsplash APIs for instant in-editor image insertion",
        "A companion Next.js web app for reusable email template management",
        "Zero-touch Chrome Store releases via automated CI/CD",
      ],
    },
    {
      id: "mobile",
      n: "04",
      label: "Mobile & Multi-Platform",
      icon: "device" as DomainIconName,
      company: "WeXcute",
      period: "2021 — 2022",
      lede: "Automated Bitrise pipelines that cut mobile deployment time by more than 90%.",
      points: [
        "Translated UI/UX wireframes into pixel-perfect SPAs in React and Angular",
        "Implemented the full mobile UI for Lina App on iOS and Android with Ionic",
        "Delivered responsive interfaces and API integrations across client projects",
        "Owned CI/CD configuration, JIRA planning and cross-team collaboration",
      ],
    },
    {
      id: "fullstack",
      n: "05",
      label: "Full-Stack & Infrastructure",
      icon: "system" as DomainIconName,
      company: "BaddelOnline",
      period: "2020 — 2021",
      lede: "Client, server and infrastructure owned at the same time — provisioned as code, shipped over the air.",
      points: [
        "AWS infrastructure — EC2, S3, ECR, Lambda, DynamoDB — provisioned via Terraform",
        "Dockerised the entire project, with docker-compose for service orchestration",
        "Over-the-air CI/CD pipelines for zero-downtime deployment",
        "A scalable Node.js service running on edge hardware in the field",
      ],
    },
  ],
} as const;

// ── 03 · Experience ──────────────────────────────────────────
export const experienceData = {
  index: "03",
  kicker: "Experience",
  title: ["Five teams,", "one trajectory."],
  /** Axis for the tenure chart. Inclusive of a little headroom. */
  axis: { start: "2020-09", end: "2026-09" },
  roles: [
    {
      n: "01",
      role: "Senior Frontend Engineer",
      company: "Tante-e",
      companyUrl: "https://tante-e.com",
      from: "Nov 2024",
      to: "Present",
      start: "2024-11",
      end: null,
      location: "Cologne, Germany · Remote",
      description:
        "Leading end-to-end Shopify development for international brands — custom storefront builds, performance, accessibility. Metafield-driven content, advanced UI components, and third-party integration.",
      note: "International brand storefronts",
      tech: [
        "Shopify Liquid",
        "JavaScript",
        "SCSS",
        "Metafields",
        "GTM",
        "Klaviyo",
      ],
    },
    {
      n: "02",
      role: "Senior Frontend Engineer",
      company: "Adam.AI",
      companyUrl: "https://adam.ai",
      from: "Sep 2022",
      to: "Oct 2024",
      start: "2022-09",
      end: "2024-10",
      location: "San Francisco Bay Area, USA · Hybrid",
      description:
        "Drove the next-generation rebuild of the platform. Architected the GraphQL query and mutation paradigm, led the design system revamp with the design team, and shipped real-time meeting transcription and summarisation.",
      note: "Design system & GraphQL architecture",
      tech: ["React", "TypeScript", "GraphQL", "Design System", "AI"],
    },
    {
      n: "03",
      role: "Frontend Engineer",
      company: "NOMO",
      companyUrl: "https://www.linkedin.com/company/nomo-app/",
      from: "Feb 2022",
      to: "Sep 2022",
      start: "2022-02",
      end: "2022-09",
      location: "Cairo, Egypt",
      description:
        "Built a fully customisable SlateJS editor inside Gmail compose as a Chrome Extension. Custom plugins, Giphy and Unsplash integration, a companion Next.js template manager, and automated Chrome Store publishing.",
      note: "Published on the Chrome Web Store",
      tech: ["Next.js", "SlateJS", "Chrome Extension", "TypeScript", "CI/CD"],
    },
    {
      n: "04",
      role: "Frontend Engineer",
      company: "WeXcute",
      companyUrl: "https://wexcute.com/en",
      from: "Jul 2021",
      to: "Feb 2022",
      start: "2021-07",
      end: "2022-02",
      location: "Cairo, Egypt",
      description:
        "Turned UI/UX wireframes into pixel-perfect, responsive SPAs in React and Angular. Built the Lina App mobile UI for iOS and Android with Ionic, and Bitrise pipelines that cut deployment time by over 90%.",
      note: "90% faster mobile deploys",
      tech: ["React", "Angular", "Ionic", "Bitrise", "SCSS"],
    },
    {
      n: "05",
      role: "Software Engineer",
      company: "BaddelOnline",
      companyUrl: "https://www.baddelonline.com/",
      from: "Oct 2020",
      to: "Jul 2021",
      start: "2020-10",
      end: "2021-07",
      location: "Cairo, Egypt",
      // The one place the Mechatronics side of the CV surfaces: the
      // earliest role, in a single closing clause.
      description:
        "Full-stack across client, server and infrastructure. A Node.js application on Raspberry Pi, AWS provisioned with Terraform, the project dockerised, OTA CI/CD pipelines — and, coming out of Mechatronics, the embedded C and the circuit board underneath it all.",
      note: "Client, server and infrastructure",
      tech: ["Node.js", "AWS", "Docker", "Terraform", "CI/CD", "Embedded C"],
    },
  ],
} as const;

// ── 04 · Capability ──────────────────────────────────────────
// Deliberately not a tag cloud. Four claims, each with the
// evidence behind it and the tools it was made with.
export const capabilityData = {
  index: "04",
  kicker: "Capability",
  title: ["What I can be", "trusted with."],
  standfirst:
    "Four areas, each with the work that proves it. The tools are listed last on purpose — they are the least interesting part.",
  areas: [
    {
      n: "01",
      name: "Interface",
      claim:
        "Production React and Angular at scale, typed end to end and accessible by default.",
      evidence:
        "Revamped the entire adam.ai design system alongside the design team; shipped pixel-perfect SPAs from wireframes at WeXcute.",
      stack: [
        "React",
        "Next.js",
        "TypeScript",
        "Angular",
        "React Native",
        "Ionic",
        "HTML5 & CSS3",
        "SCSS",
        "Figma",
        "Accessibility (WCAG)",
      ],
    },
    {
      n: "02",
      name: "Commerce",
      claim:
        "Shopify storefronts that survive real merchandising, not just a launch screenshot.",
      evidence:
        "Leading storefront development for international brands at Tante-e — Metafield-driven content, variant logic, bespoke checkout.",
      stack: [
        "Shopify Liquid",
        "Metafields",
        "Theme development",
        "Checkout customisation",
        "Google Tag Manager",
        "Klaviyo",
        "UserWay",
        "Core Web Vitals",
      ],
    },
    {
      n: "03",
      name: "Platform",
      claim:
        "The API contract underneath the interface — and the infrastructure it runs on, written as code.",
      evidence:
        "Architected adam.ai's GraphQL paradigm; provisioned AWS with Terraform and dockerised an entire product at BaddelOnline.",
      stack: [
        "GraphQL",
        "Node.js",
        "AWS (EC2, S3, Lambda)",
        "Docker",
        "Terraform",
        "System design",
      ],
    },
    {
      n: "04",
      name: "Delivery",
      claim:
        "Releases that are boring on purpose: automated, repeatable, fast enough to run daily.",
      evidence:
        "Bitrise pipelines that cut mobile deployment time by over 90% at WeXcute; zero-touch Chrome Web Store publishing at NOMO.",
      stack: [
        "CI/CD",
        "GitHub Actions",
        "Bitrise",
        "BitBucket",
        "Chrome Extensions",
        "SlateJS",
      ],
    },
  ],
} as const;

// ── 05 · Contact ─────────────────────────────────────────────
export const contactData = {
  index: "05",
  kicker: "Contact",
  title: ["Tell me what", "you're building."],
  body: "I read every message. If it involves a Shopify storefront, a React platform, or an interface that has to be both fast and correct, it's the kind of thing I want to hear about.",
  form: {
    fields: {
      name: { label: "Your name", placeholder: "Jane Cooper" },
      email: { label: "Email", placeholder: "jane@studio.com" },
      message: {
        label: "Message",
        placeholder: "A sentence or two about the work.",
      },
    },
    submit: "Send message",
    sending: "Sending",
    success: "Thank you — your message is on its way. I'll reply from my inbox.",
  },
} as const;

// ── Colophon ─────────────────────────────────────────────────
export const colophonData = {
  note: "Set in Instrument Serif and Inter. Built with Next.js, React Three Fiber and Tailwind CSS. The lens is real-time refractive glass, not an image.",
} as const;
