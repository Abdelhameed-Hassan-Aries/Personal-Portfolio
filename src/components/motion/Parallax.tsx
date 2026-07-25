"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type ParallaxProps = {
  children: ReactNode;
  /**
   * Total travel in px across the element's full pass through the
   * viewport. Negative moves against the scroll (nearer the reader).
   */
  distance?: number;
  className?: string;
};

/**
 * A depth layer. The spring is what keeps it from feeling like a
 * position readout — the layer has to catch up with the scroll.
 */
export default function Parallax({
  children,
  distance = 60,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const raw = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const y = useSpring(raw, { stiffness: 68, damping: 26, mass: 0.85 });

  if (reduced) {
    return (
      <div ref={ref} className={`relative ${className ?? ""}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`relative ${className ?? ""}`}>
      <motion.div data-parallax style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}
