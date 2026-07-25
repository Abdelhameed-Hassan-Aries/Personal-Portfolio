"use client";

import { stations } from "@/data/portfolio";
import { STATION_COUNT } from "./travel";

export default function Wayfinding({
  active,
  onJump,
  fillRef,
}: {
  active: number;
  onJump: (index: number) => void;
  fillRef: React.RefObject<HTMLSpanElement | null>;
}) {
  return (
    <nav
      aria-label="Stations"
      className="fixed top-1/2 left-4 z-30 -translate-y-1/2 md:left-8"
    >
      <p className="u-mono mb-6 text-ash-dim">
        <span className="text-sodium">{stations[active]?.index ?? "01"}</span>
        {" / "}
        {String(STATION_COUNT).padStart(2, "0")}
      </p>

      <div className="relative">
        {/* track + travelled fill */}
        <span
          aria-hidden
          className="absolute top-1.5 bottom-1.5 left-0 w-px bg-line"
        />
        <span
          aria-hidden
          ref={fillRef}
          className="absolute top-1.5 bottom-1.5 left-0 w-px origin-top bg-sodium"
          style={{ transform: "scaleY(0)" }}
        />

        <ul className="relative flex flex-col gap-6">
          {stations.map((s, i) => {
            const isActive = i === active;
            return (
              <li key={s.id} className="flex">
                <button
                  type="button"
                  onClick={() => onJump(i)}
                  aria-current={isActive ? "step" : undefined}
                  className="group flex cursor-pointer items-center gap-3 py-0.5 pl-0 text-left"
                >
                  <span
                    aria-hidden
                    className={`h-px transition-all duration-500 ${
                      isActive
                        ? "w-6 bg-sodium"
                        : "w-3 bg-ash-dim group-hover:w-5 group-hover:bg-ash"
                    }`}
                  />
                  <span
                    className={`u-mono transition-colors duration-500 ${
                      isActive
                        ? "text-ink"
                        : "text-ash-dim group-hover:text-ash"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
