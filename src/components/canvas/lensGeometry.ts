import { LatheGeometry, Vector2 } from "three";

/**
 * A real biconvex lens, lathed from an optical profile.
 *
 * The centre is a true spherical cap (radius derived from the aperture
 * and the sag, the way an optician would specify it) so the glass
 * magnifies whatever sits behind it instead of merely smearing it. The
 * outer 20% of the radius is two ground flats — a shallow polished band
 * and a steep chamfer — which is what catches the studio lights and
 * gives the edge its machined read.
 *
 * Profile units are normalised to an aperture radius of 1; scale the
 * mesh to size.
 */

const APERTURE = 1;
const EDGE_THICKNESS = 0.055;
const CENTRE_THICKNESS = 0.38;
const CAP_EDGE = 0.8;

/** Sag of one surface. */
const SAG = (CENTRE_THICKNESS - EDGE_THICKNESS) / 2;
/** Radius of curvature that produces that sag over that aperture. */
const CURVATURE = (APERTURE * APERTURE + SAG * SAG) / (2 * SAG);
const RIM_OFFSET = Math.sqrt(CURVATURE * CURVATURE - APERTURE * APERTURE);

function surface(r: number): number {
  return (
    Math.sqrt(CURVATURE * CURVATURE - r * r) - RIM_OFFSET + EDGE_THICKNESS / 2
  );
}

/** Ground flats, inner → outer. */
const FLATS: readonly [number, number][] = [
  [0.93, 0.0615],
  [APERTURE, EDGE_THICKNESS / 2],
];

export function createLensProfile(capSegments = 20): Vector2[] {
  const points: Vector2[] = [];

  for (let i = 0; i <= capSegments; i++) {
    const r = (CAP_EDGE * i) / capSegments;
    points.push(new Vector2(r, surface(r)));
  }
  for (const [r, y] of FLATS) points.push(new Vector2(r, y));
  for (const [r, y] of [...FLATS].reverse()) points.push(new Vector2(r, -y));
  for (let i = capSegments; i >= 0; i--) {
    const r = (CAP_EDGE * i) / capSegments;
    points.push(new Vector2(r, -surface(r)));
  }

  return points;
}

export function createLensGeometry(radialSegments = 96, capSegments = 20) {
  const geometry = new LatheGeometry(
    createLensProfile(capSegments),
    radialSegments,
  );
  geometry.computeBoundingSphere();
  return geometry;
}
