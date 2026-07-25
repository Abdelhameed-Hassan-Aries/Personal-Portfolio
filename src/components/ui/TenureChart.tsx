"use client";

import { motion } from "framer-motion";
import { EASE_EDITORIAL, VIEWPORT } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { experienceData } from "@/data/portfolio";

function toMonths(ym: string): number {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
}

const AXIS_START = toMonths(experienceData.axis.start);
const AXIS_END = toMonths(experienceData.axis.end);
const SPAN = AXIS_END - AXIS_START;

const YEARS = Array.from(
  { length: Math.floor(AXIS_END / 12) - Math.ceil(AXIS_START / 12) + 1 },
  (_, i) => Math.ceil(AXIS_START / 12) + i,
).filter((year) => {
  const pos = toMonths(`${year}-01`);
  return pos >= AXIS_START && pos <= AXIS_END;
});

const bars = experienceData.roles.map((role) => {
  const start = toMonths(role.start);
  const end = role.end ? toMonths(role.end) : AXIS_END;
  return {
    company: role.company,
    current: role.end === null,
    left: ((start - AXIS_START) / SPAN) * 100,
    width: ((end - start) / SPAN) * 100,
    months: end - start,
  };
});

/**
 * Tenure, drawn to scale on a shared axis. It is the one place on the
 * page where the shape of a career is visible at a glance — which is
 * more useful than five identical cards.
 */
export default function TenureChart() {
  const reduced = usePrefersReducedMotion();
  const grid = "grid grid-cols-[4.75rem_1fr] gap-x-4 sm:grid-cols-[8.5rem_1fr] sm:gap-x-6";

  return (
    <figure className="mt-20 sm:mt-24">
      <figcaption className="flex items-baseline justify-between gap-6 border-b border-hairline pb-5">
        <span className="text-label text-fg-2 uppercase">Tenure, to scale</span>
        <span className="text-label tabular text-fg-3 uppercase">
          {experienceData.axis.start.slice(0, 4)} — Present
        </span>
      </figcaption>

      <div className="pt-8">
        {bars.map((bar, i) => (
          <div key={bar.company} className={`${grid} items-center py-2.5`}>
            <span className="text-label truncate text-fg-3 uppercase">
              {bar.company}
            </span>
            <div className="relative h-1">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-hairline-soft"
              />
              <motion.span
                data-reveal
                className={`absolute top-1/2 h-[3px] origin-left -translate-y-1/2 rounded-full ${
                  bar.current ? "bg-accent" : "bg-fg-4"
                }`}
                style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
                initial={reduced ? undefined : { scaleX: 0 }}
                whileInView={reduced ? undefined : { scaleX: 1 }}
                viewport={VIEWPORT}
                transition={{
                  duration: 1.15,
                  delay: 0.1 + i * 0.09,
                  ease: EASE_EDITORIAL,
                }}
              />
              <span className="sr-only">
                {bar.months} months at {bar.company}
              </span>
            </div>
          </div>
        ))}

        <div className={`${grid} pt-5`}>
          <span aria-hidden="true" />
          <div
            aria-hidden="true"
            className="relative h-7 border-t border-hairline"
          >
            {YEARS.map((year) => {
              const pos = ((toMonths(`${year}-01`) - AXIS_START) / SPAN) * 100;
              return (
                <span
                  key={year}
                  className={`absolute top-0 flex flex-col items-center gap-1.5 ${
                    year % 2 === 1 ? "flex" : "hidden sm:flex"
                  }`}
                  style={{ left: `${pos}%` }}
                >
                  <span className="h-1.5 w-px bg-hairline" />
                  <span className="text-label tabular -translate-x-1/2 text-fg-4">
                    {year}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </figure>
  );
}
