"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrival, Craft, Path, Signal, Work } from "@/components/content/blocks";
import { stations } from "@/data/portfolio";
import Wayfinding from "./Wayfinding";
import { STATION_COUNT, clamp01, follow, travel } from "./travel";

const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <SceneLoading />,
});

function SceneLoading() {
  return (
    <div className="absolute inset-0 flex items-end justify-center pb-24">
      <p className="u-mono text-ash-dim">
        <span className="u-breathe inline-block">Entering</span>
      </p>
    </div>
  );
}

/** Fade window, in station units, over which a plane rises out of the fog. */
const WINDOW = 0.72;

export default function SpatialSite() {
  const [active, setActive] = useState(0);
  const planes = useRef<Array<HTMLDivElement | null>>([]);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(0);
  const pendingFocus = useRef<number | null>(null);

  const jumpTo = useCallback((index: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    pendingFocus.current = index;
    window.scrollTo({
      top: (index / (STATION_COUNT - 1)) * max,
      behavior: "smooth",
    });
  }, []);

  const jumpToId = useCallback(
    (id: string) => {
      const index = stations.findIndex((s) => s.id === id);
      if (index >= 0) jumpTo(index);
    },
    [jumpTo],
  );

  useEffect(() => {
    let frame = 0;
    let last = performance.now();

    const readScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      travel.raw = max > 0 ? clamp01(window.scrollY / max) : 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      travel.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      travel.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      travel.eased = follow(travel.eased, travel.raw, dt);

      const pos = travel.eased * (STATION_COUNT - 1);
      const px = travel.pointerX;
      const py = travel.pointerY;

      for (let i = 0; i < STATION_COUNT; i++) {
        const el = planes.current[i];
        if (!el) continue;
        const d = pos - i;
        const a = Math.max(0, 1 - Math.abs(d) / WINDOW);
        const opacity = a * a * (3 - 2 * a);
        const scale = 1 + d * 0.45;
        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(${px * -16}px, ${py * -10 + d * -34}px, 0) scale(${scale})`;
        el.style.filter =
          opacity < 0.002 || opacity > 0.995
            ? "none"
            : `blur(${(Math.abs(d) * 7).toFixed(2)}px)`;
        const interactive = opacity > 0.85;
        el.style.pointerEvents = interactive ? "auto" : "none";
        el.inert = !interactive;
      }

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${travel.eased})`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(
          Math.max(0, 1 - travel.eased * 22),
        );
      }

      const idx = Math.min(STATION_COUNT - 1, Math.max(0, Math.round(pos)));
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }

      if (pendingFocus.current !== null) {
        const target = planes.current[pendingFocus.current];
        if (target && !target.inert) {
          target.focus({ preventScroll: true });
          pendingFocus.current = null;
        }
      }

      frame = requestAnimationFrame(loop);
    };

    readScroll();
    travel.eased = travel.raw;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const content = [
    <Arrival key="arrival" onJump={jumpToId} />,
    <Craft key="craft" />,
    <Work key="work" />,
    <Path key="path" />,
    <Signal key="signal" />,
  ];

  return (
    <>
      {/* the space */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <Scene />
        <div className="u-haze absolute inset-0" />
        {/* reading scrim: the type column sits on a slightly deeper void */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(8,8,10,0.82) 0%, rgba(8,8,10,0.62) 26%, rgba(8,8,10,0.35) 48%, transparent 74%)",
          }}
        />
        <div className="u-vignette absolute inset-0" />
        <div className="u-grain absolute inset-0 overflow-hidden" />
      </div>

      {/* pinned station planes */}
      <div className="pointer-events-none fixed inset-0 z-20">
        {stations.map((s, i) => (
          <div
            key={s.id}
            id={s.id}
            ref={(el) => {
              planes.current[i] = el;
            }}
            tabIndex={-1}
            aria-label={`Station ${s.index}, ${s.label}`}
            className="absolute inset-0 flex items-center will-change-transform outline-none"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <div className="w-full max-w-[36rem] pr-6 pl-20 md:max-w-[38rem] md:pl-40 lg:max-w-[46rem] lg:pl-48">
              {content[i]}
            </div>
          </div>
        ))}
      </div>

      <header className="fixed top-6 left-4 z-30 md:left-8">
        <p className="u-mono text-ink">A.H.</p>
      </header>

      <Wayfinding active={active} onJump={jumpTo} fillRef={fillRef} />

      <div
        ref={hintRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-7 left-1/2 z-30 -translate-x-1/2 text-center"
      >
        <span aria-hidden className="u-breathe mx-auto mb-2 block h-8 w-px bg-sodium/60" />
        <p className="u-mono text-ash-dim">Scroll to travel</p>
      </div>

      {/* real scroll length, so scroll position maps to depth */}
      <div
        aria-hidden="true"
        style={{ height: `${STATION_COUNT * 100}vh` }}
      />
    </>
  );
}
