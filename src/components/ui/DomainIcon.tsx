import type { DomainIconName } from "@/data/portfolio";

/**
 * Five glyphs drawn on one 24-unit grid with a single stroke weight, so
 * they read as a set rather than as five borrowed icons.
 */
export default function DomainIcon({
  name,
  className = "",
}: {
  name: DomainIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {GLYPHS[name]}
    </svg>
  );
}

const GLYPHS: Record<DomainIconName, React.ReactNode> = {
  /* Commerce — a bag. */
  commerce: (
    <>
      <path d="M4.4 8h15.2l-1 12.4a1.2 1.2 0 0 1-1.2 1.1H6.6a1.2 1.2 0 0 1-1.2-1.1Z" />
      <path d="M9 8V6.2a3 3 0 0 1 6 0V8" />
      <path d="M4.4 12h15.2" opacity={0.45} />
    </>
  ),

  /* Intelligence — an aperture. */
  intelligence: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="3.1" />
      <path d="M14.2 9.8 18.1 5.9M9.8 9.8 5.9 5.9M9.8 14.2 5.9 18.1M14.2 14.2l3.9 3.9" />
    </>
  ),

  /* Editor — set text and a live caret. */
  editor: (
    <>
      <path d="M4 6.5h8.5M4 11.5h6M4 16.5h9.5" />
      <path d="M17.5 4v16" />
      <path d="M15.6 4h3.8M15.6 20h3.8" opacity={0.55} />
    </>
  ),

  /* Multi-platform — one product, two surfaces. */
  device: (
    <>
      <path d="M3 5.5h13.5a1 1 0 0 1 1 1v2" />
      <path d="M3 5.5v10a1 1 0 0 0 1 1h6.5" />
      <path d="M8.5 19.5h3" opacity={0.55} />
      <rect x="13.5" y="8.5" width="7.5" height="12" rx="1.4" />
      <path d="M16.4 18.2h1.7" opacity={0.55} />
    </>
  ),

  /* Systems — a microcontroller. */
  system: (
    <>
      <rect x="7.2" y="7.2" width="9.6" height="9.6" rx="0.8" />
      <rect x="10.4" y="10.4" width="3.2" height="3.2" rx="0.4" opacity={0.55} />
      <path d="M9.6 7.2V4M12 7.2V4M14.4 7.2V4M9.6 16.8V20M12 16.8V20M14.4 16.8V20M7.2 9.6H4M7.2 12H4M7.2 14.4H4M16.8 9.6H20M16.8 12H20M16.8 14.4H20" />
    </>
  ),
};
