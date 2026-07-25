"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_EDITORIAL, maskedLine, VIEWPORT } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type RevealProps = {
  children: ReactNode;
  /** Seconds. */
  delay?: number;
  /** Travel distance in px. */
  distance?: number;
  duration?: number;
  className?: string;
};

/** A block settling into place — opacity plus a short, weighted rise. */
export function Reveal({
  children,
  delay = 0,
  distance = 20,
  duration = 1,
  className,
}: RevealProps) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

type MaskedLinesProps = {
  lines: readonly (string | { text: string; italic?: boolean })[];
  /** Rendered element for the whole block. */
  as?: "h1" | "h2" | "h3" | "p" | "div";
  id?: string;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
};

/**
 * Per-line masked reveal: each line slides up out of its own overflow
 * clip, staggered. Line breaks are authored, not measured, so the
 * editorial rag is intentional at every breakpoint.
 *
 * The in-view trigger has to live on the unclipped wrapper. A line that
 * starts translated fully below its own `overflow: hidden` mask is
 * clipped away, and IntersectionObserver honours ancestor clipping — so
 * putting `whileInView` on the line itself deadlocks: it can never come
 * into view, so it never animates. Variant propagation from the parent
 * is the fix.
 */
export function MaskedLines({
  lines,
  as = "div",
  id,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.085,
  duration = 1.05,
}: MaskedLinesProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = motion[as];

  return (
    <Tag
      id={id}
      className={className}
      initial={reduced ? undefined : "hidden"}
      whileInView={reduced ? undefined : "shown"}
      viewport={VIEWPORT}
    >
      {lines.map((line, i) => {
        const text = typeof line === "string" ? line : line.text;
        const italic = typeof line === "string" ? false : line.italic;
        return (
          <span className="line-mask" key={`${text}-${i}`}>
            <motion.span
              data-reveal
              className={[
                "block",
                italic ? "italic" : undefined,
                lineClassName,
              ]
                .filter(Boolean)
                .join(" ")}
              variants={reduced ? undefined : maskedLine}
              transition={{
                duration,
                delay: delay + i * stagger,
                ease: EASE_EDITORIAL,
              }}
            >
              {text}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/** A hairline that draws itself in from the leading edge. */
export function Rule({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return <div className={`h-px w-full bg-hairline ${className}`} />;
  }

  return (
    <motion.div
      data-reveal
      className={`h-px w-full origin-left bg-hairline ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.25, delay, ease: EASE_EDITORIAL }}
    />
  );
}
