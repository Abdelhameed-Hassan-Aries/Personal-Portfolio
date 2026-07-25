/**
 * A single mutable travel state shared between the DOM overlay controller
 * (which owns the rAF loop) and the WebGL camera rig (which only reads).
 * Deliberately outside React: this updates every frame and must never
 * trigger a render.
 */

export const STATION_COUNT = 5;

/** World-space gap between stations along -Z. */
export const STATION_GAP = 22;

/** How far in front of a station's portal the camera parks. */
export const STANDOFF = 11.5;

export const TOTAL_DEPTH = (STATION_COUNT - 1) * STATION_GAP;

export const travel = {
  /** Raw scroll progress, 0 → 1. Immediate, never smoothed. */
  raw: 0,
  /** Inertial follower. What the camera and overlay actually use. */
  eased: 0,
  /** Pointer offset, -1 → 1 on both axes. */
  pointerX: 0,
  pointerY: 0,
};

/** Frame-rate independent exponential smoothing. */
export function follow(current: number, target: number, dt: number, rate = 5.5) {
  return current + (target - current) * (1 - Math.exp(-dt * rate));
}

export function stationZ(index: number) {
  return -index * STATION_GAP;
}

export function cameraZ(progress: number) {
  return STANDOFF - progress * TOTAL_DEPTH;
}

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
