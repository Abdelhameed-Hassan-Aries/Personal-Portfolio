"use client";

import { useSyncExternalStore } from "react";

export type RenderTier = "pending" | "full" | "lite" | "off";

function detect(): RenderTier {
  if (typeof window === "undefined") return "pending";

  // No WebGL2, no refraction. Fall back to type alone.
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return "off";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "off";
  }

  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData === true;
  if (saveData) return "off";

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 900;
  const cores = navigator.hardwareConcurrency;
  const fewCores = typeof cores === "number" && cores > 0 && cores <= 4;

  if (coarse || narrow || fewCores) return "lite";
  return "full";
}

let cached: RenderTier | null = null;
const listeners = new Set<() => void>();
let bound = false;

function bindResize() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  let timer: ReturnType<typeof setTimeout>;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const next = detect();
      if (next === cached) return;
      cached = next;
      listeners.forEach((listener) => listener());
    }, 250);
  });
}

function subscribe(onChange: () => void): () => void {
  bindResize();
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function getSnapshot(): RenderTier {
  cached ??= detect();
  return cached;
}

function getServerSnapshot(): RenderTier {
  return "pending";
}

/**
 * How much refraction this device has earned.
 *
 * `full`  — transmission with backside, dispersion and depth of field.
 * `lite`  — single-pass transmission, no post-processing, dpr 1.
 * `off`   — no canvas at all; the DOM type carries the hero.
 */
export function useRenderTier(): RenderTier {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
