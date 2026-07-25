"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
} from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import LensStage from "@/components/canvas/LensStage";
import type { LineMetric, StageMetrics } from "@/components/canvas/types";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useRenderTier } from "@/hooks/useRenderTier";
import { EASE_EDITORIAL } from "@/lib/motion";
import { heroData, siteConfig } from "@/data/portfolio";

/**
 * One display line of the hero headline.
 *
 * Revealed with a clip rather than a translate, deliberately: clipping
 * is a paint operation, so the line's box never moves and the pixel
 * measurements handed to the WebGL scene are valid from the first
 * frame.
 */
function DisplayLine({
  text,
  italic,
  delay,
  reduced,
  registerLine,
  registerProbe,
}: {
  text: string;
  italic: boolean;
  delay: number;
  reduced: boolean;
  registerLine: (node: HTMLSpanElement | null) => void;
  registerProbe: (node: HTMLElement | null) => void;
}) {
  const cover = useMotionValue(reduced ? 0 : 100);
  const clipPath = useMotionTemplate`inset(-8% -14% ${cover}% -2%)`;

  useEffect(() => {
    if (reduced) {
      cover.set(0);
      return;
    }
    const controls = animate(cover, 0, {
      duration: 1.35,
      delay,
      ease: EASE_EDITORIAL,
    });
    return () => controls.stop();
  }, [cover, delay, reduced]);

  return (
    <motion.span
      ref={registerLine}
      data-reveal
      className={`block ${italic ? "italic" : ""}`}
      style={{ clipPath, WebkitClipPath: clipPath }}
    >
      {text}
      {/* Zero-size inline-block: its box sits exactly on the text
          baseline, which is what the scene anchors its type to. */}
      <i
        ref={registerProbe}
        aria-hidden="true"
        className="inline-block h-0 w-0 overflow-hidden align-baseline"
      />
    </motion.span>
  );
}

export default function Hero() {
  const reduced = usePrefersReducedMotion();
  const tier = useRenderTier();

  const sectionRef = useRef<HTMLElement>(null);
  const lineNodes = useRef<(HTMLSpanElement | null)[]>([]);
  const probeNodes = useRef<(HTMLElement | null)[]>([]);

  const [metrics, setMetrics] = useState<StageMetrics | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [canvasLost, setCanvasLost] = useState(false);

  const canvasWanted = (tier === "full" || tier === "lite") && !canvasLost;

  const measure = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;

    const base = section.getBoundingClientRect();
    const lines: LineMetric[] = [];

    heroData.display.forEach((line, i) => {
      const node = lineNodes.current[i];
      const probe = probeNodes.current[i];
      const textNode = node?.firstChild;
      if (!node || !probe || !textNode) return;

      const range = document.createRange();
      range.selectNodeContents(textNode);
      const textRect = range.getBoundingClientRect();

      const styles = getComputedStyle(node);
      const fontSize = parseFloat(styles.fontSize);
      const spacing = styles.letterSpacing;
      const letterSpacing =
        !spacing || spacing === "normal" ? 0 : parseFloat(spacing) / fontSize;

      lines.push({
        text: line.text,
        italic: line.italic,
        x: textRect.left - base.left,
        baseline: probe.getBoundingClientRect().top - base.top,
        fontSize,
        width: textRect.width,
        letterSpacing,
      });
    });

    if (lines.length !== heroData.display.length) return;
    setMetrics({ lines, width: base.width, height: base.height });
  }, []);

  useLayoutEffect(() => {
    if (!canvasWanted) return;

    let cancelled = false;
    const run = () => {
      if (!cancelled) measure();
    };

    run();
    // Re-measure once webfonts have settled: serif metrics move the
    // baseline noticeably between the fallback and Instrument Serif.
    document.fonts?.ready.then(run).catch(() => {});

    const observer = new ResizeObserver(run);
    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [canvasWanted, measure]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {canvasWanted && (
        <LensStage
          metrics={metrics}
          tier={tier === "full" ? "full" : "lite"}
          reduced={reduced}
          ready={sceneReady}
          onReady={() => setSceneReady(true)}
          onLost={() => {
            setSceneReady(false);
            setCanvasLost(true);
          }}
        />
      )}

      {/* The canvas layer sits at z-10, above the DOM display type and
          below everything else in the hero. Because the scene clears to
          the same ink as the page and replays the headline at the exact
          measured position, the handoff is invisible — and if WebGL ever
          fails, the DOM type is simply uncovered again. */}
      <div className="shell relative flex min-h-svh flex-1 flex-col">
        {/* ── Standfirst ─────────────────────────────────────── */}
        <div className="relative z-20 flex items-start justify-between gap-6 pt-28 sm:pt-32">
          <motion.div
            data-reveal
            initial={reduced ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE_EDITORIAL }}
            className="flex flex-col gap-3"
          >
            <p className="text-label text-fg-2 uppercase">{heroData.eyebrow}</p>
            {siteConfig.available && (
              <p className="text-note flex flex-wrap items-center gap-x-2.5 gap-y-1 text-fg-3">
                <span
                  aria-hidden="true"
                  className="inline-block size-1.5 rounded-full bg-accent"
                />
                {siteConfig.availability}
                <span aria-hidden="true" className="text-fg-4">
                  /
                </span>
                {siteConfig.location}
              </p>
            )}
          </motion.div>

          {/* Cover line, set opposite the eyebrow — the specialisation
              in two lines, and the canvas load state beneath it. */}
          <motion.div
            data-reveal
            initial={reduced ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: EASE_EDITORIAL }}
            className="hidden shrink-0 flex-col items-end gap-6 sm:flex"
          >
            <p className="font-display text-right text-[clamp(1.0625rem,1.5vw,1.4375rem)] leading-[1.24] tracking-[-0.012em] text-fg-2 italic">
              {heroData.note.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            {canvasWanted && (
              <LensLoadState visible={!sceneReady} reduced={reduced} />
            )}
          </motion.div>
        </div>

        {/* ── Headline ───────────────────────────────────────── */}
        <div className="flex flex-1 items-center py-14 sm:py-16">
          <div className="w-full">
            <h1 className="sr-only">{heroData.h1}</h1>
            <div
              aria-hidden="true"
              className="font-display optical text-hero text-fg"
            >
              {heroData.display.map((line, i) => (
                <DisplayLine
                  key={line.text}
                  text={line.text}
                  italic={line.italic}
                  delay={0.35 + i * 0.14}
                  reduced={reduced}
                  registerLine={(node) => {
                    lineNodes.current[i] = node;
                  }}
                  registerProbe={(node) => {
                    probeNodes.current[i] = node;
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── Foot ───────────────────────────────────────────── */}
        <motion.div
          data-reveal
          initial={reduced ? undefined : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.95, ease: EASE_EDITORIAL }}
          className="relative z-20 grid gap-x-10 gap-y-9 border-t border-hairline pt-8 pb-14 sm:pb-16 lg:grid-cols-12"
        >
          <p className="text-lede max-w-[46ch] text-fg-2 lg:col-span-6 xl:col-span-5">
            {heroData.lede}
          </p>

          <div className="flex flex-col gap-8 lg:col-span-6 lg:col-start-8 xl:col-span-4 xl:col-start-9">
            <dl className="grid grid-cols-3 gap-4">
              {heroData.meta.map((item) => (
                <div key={item.label} className="flex flex-col gap-1.5">
                  <dt className="text-label text-fg-3 uppercase">
                    {item.label}
                  </dt>
                  <dd className="text-note tabular text-fg">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href={heroData.cta.primary.href}
                className="text-label group inline-flex items-center gap-2.5 rounded-full border border-hairline px-5 py-3 text-fg uppercase transition-colors duration-500 hover:border-fg-3 hover:bg-elevated"
              >
                {heroData.cta.primary.label}
                <ArrowDownRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  strokeWidth={1.5}
                />
              </a>
              <a
                href={heroData.cta.secondary.href}
                className="link-quiet text-note text-fg-2 hover:text-fg"
              >
                {heroData.cta.secondary.label}
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="relative z-20">
        <ScrollCue reduced={reduced} />
      </div>
    </section>
  );
}

/**
 * The designed load state for the canvas: a hairline with a cobalt
 * segment travelling along it. No spinner, and it says what it is.
 */
function LensLoadState({
  visible,
  reduced,
}: {
  visible: boolean;
  reduced: boolean;
}) {
  return (
    <div
      className="flex flex-col items-end gap-3 transition-opacity duration-700"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    >
      <span className="text-label text-fg-3 uppercase">
        {reduced ? "Static render" : "Rendering lens"}
      </span>
      <span className="relative block h-px w-28 overflow-hidden bg-hairline">
        {!reduced && (
          <motion.span
            className="absolute inset-y-0 w-10 bg-accent"
            animate={{ x: ["-2.5rem", "7rem"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
    </div>
  );
}

function ScrollCue({ reduced }: { reduced: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute right-6 bottom-16 hidden flex-col items-center gap-4 xl:flex"
    >
      <span
        className="text-label text-fg-3 uppercase"
        style={{ writingMode: "vertical-rl" }}
      >
        Scroll
      </span>
      <span className="relative block h-14 w-px overflow-hidden bg-hairline">
        {!reduced && (
          <motion.span
            className="absolute inset-x-0 h-5 bg-fg-3"
            animate={{ y: ["-1.25rem", "3.5rem"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
    </div>
  );
}
