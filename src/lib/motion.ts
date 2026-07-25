import type { Transition, Variants } from "framer-motion";

/** Long editorial easing — everything on this site moves with mass. */
export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;
export const EASE_MASS = [0.33, 0, 0.15, 1] as const;

export const T_SLOW: Transition = {
  duration: 1.15,
  ease: EASE_EDITORIAL,
};

export const T_MEDIUM: Transition = {
  duration: 0.9,
  ease: EASE_EDITORIAL,
};

export const T_QUICK: Transition = {
  duration: 0.55,
  ease: EASE_EDITORIAL,
};

/** Shared viewport config so every reveal on the page triggers alike. */
export const VIEWPORT = { once: true, margin: "-8% 0px -14% 0px" } as const;

/** A line sliding out from behind its own mask. */
export const maskedLine: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%" },
};

/** A block settling into place. */
export const settle: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: { opacity: 1, y: 0 },
};

/** A hairline drawing itself in from the leading edge. */
export const drawRule: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1 },
};
