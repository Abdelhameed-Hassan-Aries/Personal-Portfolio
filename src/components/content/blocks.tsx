"use client";

import ContactForm from "@/components/ContactForm";
import { arrival, craft, path, pathNote, signal, site, work } from "@/data/portfolio";

/* ── shared atoms ──────────────────────────────────────────────────────── */

export function StationTitle({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className="u-display text-[clamp(2rem,4.4vw,3.1rem)] text-ink"
    >
      {children}
    </h2>
  );
}

function Rule() {
  return <span aria-hidden className="mt-7 mb-7 block h-px w-16 bg-sodium/70" />;
}

/** A button that flies the camera, or a plain anchor in flat mode. */
export function Jump({
  to,
  onJump,
  variant = "ghost",
  children,
}: {
  to: string;
  onJump?: (id: string) => void;
  variant?: "solid" | "ghost";
  children: React.ReactNode;
}) {
  const cls =
    variant === "solid"
      ? "u-mono cursor-pointer border border-sodium bg-sodium px-6 py-3 text-void transition-colors duration-300 hover:bg-transparent hover:text-sodium"
      : "u-mono cursor-pointer border border-line px-6 py-3 text-ash transition-colors duration-300 hover:border-ash-dim hover:text-ink";

  if (onJump) {
    return (
      <button type="button" onClick={() => onJump(to)} className={cls}>
        {children}
      </button>
    );
  }
  return (
    <a href={`#${to}`} className={cls}>
      {children}
    </a>
  );
}

/* ── 01 · arrival ──────────────────────────────────────────────────────── */

export function Arrival({ onJump }: { onJump?: (id: string) => void }) {
  return (
    <div className="max-w-[46rem]">
      <p className="u-mono text-sodium">{site.role}</p>
      <h1 className="u-display mt-5 text-[clamp(2.6rem,6.6vw,5rem)] text-ink">
        Abdelhameed
        <br />
        Hassan
      </h1>
      <Rule />
      <p className="max-w-[34ch] text-[clamp(1rem,1.35vw,1.15rem)] leading-relaxed text-ash">
        {arrival.line}
      </p>

      <dl className="mt-10 flex gap-10 sm:gap-14">
        {arrival.figures.map((f) => (
          <div key={f.label}>
            <dd className="u-display text-[2rem] text-ink sm:text-[2.4rem]">
              {f.value}
            </dd>
            <dt className="u-mono mt-1 text-ash-dim">{f.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-11 flex flex-wrap gap-4">
        <Jump to="craft" onJump={onJump} variant="solid">
          Walk in
        </Jump>
        <Jump to="signal" onJump={onJump}>
          Get in touch
        </Jump>
      </div>
    </div>
  );
}

/* ── 02 · craft ────────────────────────────────────────────────────────── */

export function Craft() {
  return (
    <div className="max-w-[48rem]">
      <StationTitle>Craft</StationTitle>
      <p className="mt-5 max-w-[36ch] leading-relaxed text-ash">
        Depth where it matters — performance, accessibility, commerce.
      </p>

      <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5">
        {craft.primary.map((s) => (
          <li
            key={s}
            className="u-display border-t border-sodium/45 pt-3 text-[clamp(1.1rem,2vw,1.55rem)] text-ink"
          >
            {s}
          </li>
        ))}
      </ul>

      <ul className="mt-11 grid grid-cols-2 gap-x-10 gap-y-3.5">
        {craft.secondary.map((s) => (
          <li key={s} className="u-mono border-t border-line pt-2.5 text-ash">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── 03 · work ─────────────────────────────────────────────────────────── */

export function Work() {
  return (
    <div className="max-w-[48rem]">
      <StationTitle>Work</StationTitle>
      <ol className="mt-9">
        {work.map((w, i) => (
          <li
            key={w.id}
            className="grid grid-cols-[2.4rem_1fr] gap-x-4 border-t border-line py-6 last:border-b sm:gap-x-8"
          >
            <span className="u-mono pt-1.5 text-sodium">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="u-display text-[clamp(1.35rem,2.6vw,1.95rem)] text-ink">
                {w.title}
                <span className="u-mono ml-3 align-middle text-ash-dim">
                  {w.org}
                </span>
              </h3>
              <p className="mt-2.5 max-w-[46ch] text-[0.95rem] leading-relaxed text-ash">
                {w.line}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── 04 · path ─────────────────────────────────────────────────────────── */

export function Path() {
  return (
    <div className="max-w-[44rem]">
      <StationTitle>Path</StationTitle>
      <ol className="mt-9">
        {path.map((p) => (
          <li
            key={p.org}
            className="flex flex-col gap-1 border-t border-line py-4 last:border-b sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6"
          >
            <span className="text-[0.98rem] text-ink">
              {p.role}
              <span className="u-mono ml-3 text-ash-dim">{p.org}</span>
            </span>
            <span className="u-mono text-ash">{p.years}</span>
          </li>
        ))}
      </ol>
      <p className="u-mono mt-7 text-ash-dim">{pathNote}</p>
    </div>
  );
}

/* ── 05 · signal ───────────────────────────────────────────────────────── */

export function Signal() {
  return (
    <div className="max-w-[42rem]">
      <StationTitle>Signal</StationTitle>
      <p className="mt-5 max-w-[30ch] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed text-ash">
        {signal.line}
      </p>
      <ContactForm />
      <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6">
        <a
          href={site.github}
          target="_blank"
          rel="noreferrer noopener"
          className="u-mono text-ash transition-colors hover:text-sodium"
        >
          GitHub
        </a>
        <a
          href={site.linkedin}
          target="_blank"
          rel="noreferrer noopener"
          className="u-mono text-ash transition-colors hover:text-sodium"
        >
          LinkedIn
        </a>
        <span className="u-mono ml-auto text-ash-dim">{site.base}</span>
      </div>
    </div>
  );
}
