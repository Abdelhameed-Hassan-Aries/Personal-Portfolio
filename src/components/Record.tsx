"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { domains } from "@/data/portfolio";
import { buildModel } from "./viz/model";

const ThreadDiagram = dynamic(() => import("./viz/ThreadDiagram"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-end">
      <div className="flex w-full flex-col gap-[3.4%]">
        {[7, 3, 2, 9, 5, 8, 4, 6, 10, 8, 7, 6].map((k, i) => (
          <div
            key={i}
            className="bg-mark/8"
            style={{ height: k, width: `${18 + i * 6.5}%` }}
          />
        ))}
      </div>
    </div>
  ),
});

const model = buildModel();

const ENCODING = [
  "Stroke = months shipped",
  "Dotted = paused",
  "▶ = still shipping",
];

export default function Record() {
  const wrap = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      if (mq.matches) setT(1);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const travel = el.offsetHeight - window.innerHeight;
      const p = travel > 0 ? -el.getBoundingClientRect().top / travel : 1;
      // the sweep completes at 62% of the pin, so the finished state is held
      setT(Math.min(1, Math.max(0, p / 0.62)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <section id="record" aria-labelledby="record-h">
      <div ref={wrap} style={{ height: reduced ? "100svh" : "240svh" }}>
        {/* Reduced motion keeps the identical frame — it simply arrives
            already finished, with no sweep and nothing pinned. */}
        <div
          className={`flex h-svh flex-col py-6 md:py-10 ${
            reduced ? "" : "sticky top-0"
          }`}
        >
          <div className="shell flex shrink-0 items-baseline justify-between gap-6 border-t border-rule pt-4">
            <h2
              id="record-h"
              className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] sm:text-[2rem]"
            >
              The Record
            </h2>
            <p className="tag hidden sm:block">Every mark is a month shipped</p>
            <p className="tag tnum sm:hidden">
              {model.totals.threads}&nbsp;THREADS
            </p>
          </div>

          <figure className="m-0 flex min-h-0 flex-1 flex-col">
            <div className="shell min-h-0 flex-1 pt-5">
              <ThreadDiagram t={reduced ? 1 : t} reduced={reduced} />
            </div>

            <figcaption className="shell mt-3 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-3">
            {Object.values(domains).map((d) => (
              <span key={d.label} className="flex items-center gap-2">
                <i
                  aria-hidden="true"
                  className="inline-block h-[3px] w-5"
                  style={{ background: d.colour }}
                />
                <span className="tag">{d.label}</span>
              </span>
            ))}
              <span className="flex w-full gap-6 md:ml-auto md:w-auto">
                {ENCODING.map((e, i) => (
                  <span
                    key={e}
                    className={`tag !text-mark-3 ${i > 0 ? "hidden md:inline" : ""}`}
                  >
                    {e}
                  </span>
                ))}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
