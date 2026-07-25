"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

let query: MediaQueryList | null = null;

function media(): MediaQueryList | null {
  if (typeof window === "undefined") return null;
  query ??= window.matchMedia(QUERY);
  return query;
}

function subscribe(onChange: () => void): () => void {
  const mq = media();
  if (!mq) return () => {};
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return media()?.matches ?? false;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Reduced-motion preference, read as an external store so the value is
 * correct on the first client render.
 *
 * A CSS safety net in globals.css also neutralises transforms, clips and
 * transitions on `[data-reveal]` / `[data-parallax]` nodes, so a visitor
 * who has asked for reduced motion never sees a frame of animation even
 * during hydration.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
