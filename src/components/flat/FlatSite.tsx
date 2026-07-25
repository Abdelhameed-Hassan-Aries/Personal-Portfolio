"use client";

import { Arrival, Craft, Path, Signal, Work } from "@/components/content/blocks";
import { stations } from "@/data/portfolio";

/** A single receding ground plane, drawn in CSS — the flat echo of the hall. */
function Horizon() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] overflow-hidden"
    >
      <div
        className="absolute -inset-x-1/2 bottom-0 h-[160%] origin-bottom"
        style={{
          transform: "perspective(520px) rotateX(74deg)",
          backgroundImage:
            "linear-gradient(to right, #43434d 1px, transparent 1px), linear-gradient(to bottom, #43434d 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "linear-gradient(to top, rgba(0,0,0,0.95), rgba(0,0,0,0.35) 42%, transparent 74%)",
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0,0,0,0.95), rgba(0,0,0,0.35) 42%, transparent 74%)",
        }}
      />
    </div>
  );
}

function StationBand({
  index,
  label,
  id,
  children,
}: {
  index: string;
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-line px-5 py-20 sm:px-8 md:py-28"
    >
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[7rem_1fr] md:gap-12">
        <p className="u-mono flex items-center gap-3 text-ash-dim md:block md:pt-2">
          <span aria-hidden className="h-px w-4 bg-sodium/70 md:mb-3 md:block" />
          {index}
          <span className="md:mt-2 md:block">{label}</span>
        </p>
        <div>{children}</div>
      </div>
    </section>
  );
}

export default function FlatSite() {
  return (
    <div className="relative min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-void/85 backdrop-blur-sm">
        <nav
          aria-label="Sections"
          className="mx-auto flex max-w-5xl items-center gap-5 px-5 py-4 sm:px-8"
        >
          <p className="u-mono text-ink">A.H.</p>
          <ul className="ml-auto flex gap-4 sm:gap-6">
            {stations.slice(1).map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="u-mono text-ash-dim transition-colors hover:text-sodium"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="relative overflow-hidden px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36">
        <Horizon />
        <div className="relative mx-auto max-w-5xl md:pl-[8.5rem]">
          <Arrival />
        </div>
      </div>

      <StationBand index="02" label="Craft" id="craft">
        <Craft />
      </StationBand>
      <StationBand index="03" label="Work" id="work">
        <Work />
      </StationBand>
      <StationBand index="04" label="Path" id="path">
        <Path />
      </StationBand>
      <StationBand index="05" label="Signal" id="signal">
        <Signal />
      </StationBand>

      <footer className="border-t border-line px-5 py-8 sm:px-8">
        <p className="u-mono mx-auto max-w-5xl text-ash-dim">
          Abdelhameed Hassan
        </p>
      </footer>
    </div>
  );
}
