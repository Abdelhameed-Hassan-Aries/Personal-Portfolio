"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  Text,
} from "@react-three/drei";
import { DepthOfField, EffectComposer } from "@react-three/postprocessing";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  NoToneMapping,
  PointLight,
} from "three";
import { createLensGeometry } from "./lensGeometry";
import { SERIF_ITALIC, SERIF_REGULAR, type StageMetrics } from "./types";

/* ── Optics ──────────────────────────────────────────────────────
   A fixed vertical field of view and camera distance means one world
   unit is always the same fraction of the viewport height, whatever
   the device — which is what lets DOM pixel measurements be replayed
   in the scene exactly.                                            */
const FOV = 32;
const CAM_Z = 6.4;
const LENS_Z = 0.78;
const GRID_Z = -4;
const INK = "#0c0d10";

const VISIBLE_HEIGHT = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);

export type Tier = "full" | "lite";

/**
 * `?shot=1` makes the canvas readable by a headless screenshotter:
 * `preserveDrawingBuffer` keeps the framebuffer alive for the capture and
 * dpr is pinned to 1 so a software rasteriser does not run out of texture
 * memory mid-readback. Used by scripts/shots.ts; never on in normal use.
 */
function captureMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("shot");
}

/** Normalised cursor position, tracked at the window so the canvas can
    stay `pointer-events: none` and never intercept a scroll. */
type Pointer = { x: number; y: number };

function usePointerTracking(reduced: boolean) {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  return pointer;
}

type SceneProps = {
  metrics: StageMetrics;
  tier: Tier;
  reduced: boolean;
  onReady: () => void;
};

/* Deliberately modest buffers. Transmission renders the scene again per
   sample, and backside doubles that, so these numbers are the whole
   performance budget of the page. */
const BUFFERS = {
  full: {
    samples: 6,
    resolution: 384,
    backsideResolution: 128,
    env: 192,
    dof: 400,
  },
  lite: { samples: 3, resolution: 256, backsideResolution: 64, env: 128, dof: 0 },
} as const;

function useProjection() {
  const size = useThree((state) => state.size);
  return useMemo(() => {
    const unitsPerPx = VISIBLE_HEIGHT / Math.max(size.height, 1);
    const visibleWidth = VISIBLE_HEIGHT * (size.width / Math.max(size.height, 1));
    return {
      unitsPerPx,
      visibleWidth,
      visibleHeight: VISIBLE_HEIGHT,
      width: size.width,
      height: size.height,
    };
  }, [size]);
}

/* ── The headline, rendered inside the scene ─────────────────────
   MeshTransmissionMaterial refracts the render buffer, so anything it
   is meant to bend has to live in the scene. The DOM keeps the real
   <h1>; this is its optical twin.                                   */
function Headline({
  metrics,
  onSynced,
}: {
  metrics: StageMetrics;
  onSynced: () => void;
}) {
  const { unitsPerPx, width, height } = useProjection();

  return (
    <group>
      {metrics.lines.map((line, i) => (
        <Text
          key={`${line.text}-${i}`}
          font={line.italic ? SERIF_ITALIC : SERIF_REGULAR}
          fontSize={line.fontSize * unitsPerPx}
          letterSpacing={line.letterSpacing}
          lineHeight={1}
          anchorX="left"
          anchorY="top-baseline"
          color="#f7f7f8"
          position={[
            (line.x - width / 2) * unitsPerPx,
            -(line.baseline - height / 2) * unitsPerPx,
            0,
          ]}
          onSync={onSynced}
        >
          {line.text}
        </Text>
      ))}
    </group>
  );
}

/* ── Optical test plate ─────────────────────────────────────────
   A ruled plate set behind the headline and well behind the focal
   plane, so depth of field softens it and the lens has a regular
   structure to visibly bend. A grid seen through glass is the oldest
   proof of refraction there is.                                    */
function TestPlate({ metrics }: { metrics: StageMetrics }) {
  const { visibleWidth, unitsPerPx, height } = useProjection();

  const { geometry, centreY } = useMemo(() => {
    const depth = CAM_Z - GRID_Z;
    const scale = depth / CAM_Z;
    const rx = (visibleWidth * scale * 0.72) / 2;
    const ry = (VISIBLE_HEIGHT * scale * 0.52) / 2;
    const step = VISIBLE_HEIGHT / 9;
    /* Each rule is cut into short segments so per-vertex alpha can fade
       the whole plate out towards its edges — otherwise the rules just
       stop, and a plate with a visible border reads as a mistake. */
    const SUB = 24;

    const positions: number[] = [];
    const colors: number[] = [];

    const put = (x: number, y: number) => {
      positions.push(x, y, 0);
      const falloff = Math.min(1, Math.hypot(x / rx, y / ry));
      colors.push(1, 1, 1, Math.pow(1 - falloff, 1.6));
    };

    const cols = Math.floor(rx / step);
    const rows = Math.floor(ry / step);
    for (let i = -cols; i <= cols; i++) {
      for (let s = 0; s < SUB; s++) {
        put(i * step, -ry + (2 * ry * s) / SUB);
        put(i * step, -ry + (2 * ry * (s + 1)) / SUB);
      }
    }
    for (let j = -rows; j <= rows; j++) {
      for (let s = 0; s < SUB; s++) {
        put(-rx + (2 * rx * s) / SUB, j * step);
        put(-rx + (2 * rx * (s + 1)) / SUB, j * step);
      }
    }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new Float32BufferAttribute(colors, 4));

    const lines = metrics.lines;
    let cy = 0;
    if (lines.length) {
      const top = Math.min(...lines.map((l) => l.baseline - l.fontSize));
      const bottom = Math.max(...lines.map((l) => l.baseline));
      cy = -((top + bottom) / 2 - height / 2) * unitsPerPx * scale;
    }

    return { geometry: geo, centreY: cy };
  }, [visibleWidth, metrics, unitsPerPx, height]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineSegments geometry={geometry} position={[0, centreY, GRID_Z]}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.18}
        toneMapped={false}
      />
    </lineSegments>
  );
}

/* ── The lens ───────────────────────────────────────────────────── */
function Lens({
  tier,
  reduced,
  metrics,
  readyAt,
  pointer,
}: {
  tier: Tier;
  reduced: boolean;
  metrics: StageMetrics;
  readyAt: React.RefObject<number | null>;
  pointer: React.RefObject<Pointer>;
}) {
  const group = useRef<Group>(null);
  const { unitsPerPx, visibleWidth, width, height } = useProjection();

  const geometry = useMemo(
    () => createLensGeometry(tier === "full" ? 112 : 56, tier === "full" ? 22 : 12),
    [tier],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  /* The lens is sized from the type, not the viewport: just under one
     line of the headline in radius. That way it stays in proportion to
     the display setting at every breakpoint instead of swamping a short
     two-line headline on a phone. Clamped so it can never overrun a
     narrow viewport. */
  const { radius, centre } = useMemo(() => {
    const minDim = Math.min(VISIBLE_HEIGHT, visibleWidth);
    const lines = metrics.lines;

    if (!lines.length) {
      return {
        radius: minDim * 0.18,
        centre: [visibleWidth * 0.14, 0] as [number, number],
      };
    }

    const right = Math.max(...lines.map((l) => l.x + l.width));
    const top = Math.min(...lines.map((l) => l.baseline - l.fontSize));
    const bottom = Math.max(...lines.map((l) => l.baseline));
    const setSize = Math.max(...lines.map((l) => l.fontSize));

    const r = Math.min(
      setSize * unitsPerPx * (tier === "full" ? 0.95 : 0.9),
      VISIBLE_HEIGHT * 0.24,
      visibleWidth * 0.34,
    );

    /* Sit the lens just past the end of the longest line so it grazes
       the final glyphs and frames the headline rather than covering it.
       The headline has to be legible on first paint; the refraction
       still has the ruled plate and the negative space to bend. */
    const radiusPx = r / unitsPerPx;
    const apparent = CAM_Z / (CAM_Z - LENS_Z);
    const cxPx = Math.min(
      right + radiusPx * (tier === "full" ? 0.82 : 0.55),
      // Never let more than a sliver run off the trailing edge.
      width - radiusPx * apparent * 0.68,
    );
    const cyPx = top + (bottom - top) * 0.46;

    return {
      radius: r,
      centre: [
        (cxPx - width / 2) * unitsPerPx,
        -(cyPx - height / 2) * unitsPerPx,
      ] as [number, number],
    };
  }, [metrics, tier, unitsPerPx, visibleWidth, width, height]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    if (reduced) {
      g.rotation.set(-0.06, 0.16, 0);
      g.scale.setScalar(radius);
      return;
    }

    const t = state.clock.elapsedTime;
    const started = readyAt.current;
    const entrance =
      started == null ? 0 : MathUtils.clamp((t - started) / 1.7, 0, 1);
    const eased = 1 - Math.pow(1 - entrance, 3.4);

    const px = pointer.current.x;
    const py = pointer.current.y;

    g.rotation.x = MathUtils.lerp(
      g.rotation.x,
      -0.055 + py * 0.14 + Math.sin(t * 0.17) * 0.035,
      0.035,
    );
    g.rotation.y = MathUtils.lerp(
      g.rotation.y,
      (1 - eased) * -0.5 + 0.16 + px * 0.2 + Math.sin(t * 0.13) * 0.045,
      0.035,
    );
    g.rotation.z = MathUtils.lerp(g.rotation.z, px * 0.05, 0.03);

    const scroll =
      typeof window === "undefined"
        ? 0
        : MathUtils.clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1);

    g.scale.setScalar(radius * (0.9 + 0.1 * eased));
    g.position.set(
      centre[0] + px * 0.075,
      centre[1] + py * 0.05 + scroll * 0.22,
      LENS_Z + scroll * 0.5,
    );
  });

  const shared = {
    color: "#ffffff",
    ior: 1.52,
    thickness: 0.78,
    roughness: 0.035,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    attenuationDistance: 3.2,
    attenuationColor: "#ffffff",
    /* Held low on purpose: the lens is meant to focus the headline,
       not scramble it. */
    distortion: 0.03,
    distortionScale: 0.2,
    temporalDistortion: 0,
    toneMapped: false,
  } as const;

  return (
    <group ref={group} position={[centre[0], centre[1], LENS_Z]} scale={radius}>
      <mesh geometry={geometry} rotation={[Math.PI / 2, 0, 0]}>
        {tier === "full" ? (
          <MeshTransmissionMaterial
            {...shared}
            samples={BUFFERS.full.samples}
            resolution={BUFFERS.full.resolution}
            /* Backside would give the glass a second, thicker refraction
               pass — but drei's backside render and postprocessing's
               composer fight over the render target and the transmission
               buffer comes back empty (a black lens). Real refraction of
               the headline matters more than the extra pass, so: single
               pass, with the thickness and dispersion pushed up to
               compensate. */
            backside={false}
            chromaticAberration={0.12}
            anisotropicBlur={0.05}
          />
        ) : (
          <MeshTransmissionMaterial
            {...shared}
            samples={BUFFERS.lite.samples}
            resolution={BUFFERS.lite.resolution}
            backside={false}
            chromaticAberration={0.08}
            anisotropicBlur={0.04}
          />
        )}
      </mesh>
    </group>
  );
}

/* ── Studio ─────────────────────────────────────────────────────
   A baked, self-contained environment: four light forms, cool above
   and warm below, so the glass has something worth reflecting without
   fetching an HDRI.                                                */
function Studio({ tier }: { tier: Tier }) {
  return (
    <Environment resolution={BUFFERS[tier].env} frames={1}>
      <Lightformer
        form="rect"
        intensity={3.1}
        color="#eef2ff"
        position={[0, 3.2, 1.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[9, 3, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#dde4ff"
        position={[-4.2, 0.4, 1]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[3, 7, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.55}
        color="#fff3e6"
        position={[4.4, -0.8, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[3, 7, 1]}
      />
      <Lightformer
        form="circle"
        intensity={2}
        color="#ffffff"
        position={[0, -3.4, 2.6]}
        scale={3.4}
      />
    </Environment>
  );
}

/** A key light that tracks the pointer, so the specular has a source. */
function PointerKey({
  reduced,
  pointer,
}: {
  reduced: boolean;
  pointer: React.RefObject<Pointer>;
}) {
  const light = useRef<PointLight>(null);
  const { visibleWidth } = useProjection();

  /* Biased up and to the right so that at rest the specular sits on the
     rim rather than dead centre of the lens, and still tracks the
     cursor from there. */
  useFrame(() => {
    const l = light.current;
    if (!l || reduced) return;
    l.position.x = MathUtils.lerp(
      l.position.x,
      visibleWidth * 0.3 + pointer.current.x * visibleWidth * 0.45,
      0.06,
    );
    l.position.y = MathUtils.lerp(
      l.position.y,
      VISIBLE_HEIGHT * 0.34 + pointer.current.y * VISIBLE_HEIGHT * 0.45,
      0.06,
    );
  });

  return (
    <pointLight
      ref={light}
      position={[1.4, 1.1, 3.4]}
      intensity={reduced ? 7 : 9}
      distance={14}
      decay={1.6}
      color="#ffffff"
    />
  );
}

/** Scroll-linked camera. Slow push-in, slight lift, nothing more. */
function Rig({ reduced }: { reduced: boolean }) {
  useFrame((state) => {
    if (reduced) return;
    const p = MathUtils.clamp(
      window.scrollY / Math.max(window.innerHeight, 1),
      0,
      1,
    );
    const { position, rotation } = state.camera;
    position.z = MathUtils.lerp(position.z, CAM_Z - p * 0.9, 0.08);
    position.y = MathUtils.lerp(position.y, -p * 0.2, 0.08);
    rotation.x = MathUtils.lerp(rotation.x, p * 0.028, 0.08);
  });

  return null;
}

/**
 * EffectComposer turns `renderer.autoClear` off and clears explicitly in
 * its own passes. MeshTransmissionMaterial, meanwhile, renders the scene
 * into an off-screen buffer with a plain `gl.render()` — which, with
 * autoClear off, never clears that buffer's depth. Stale depth then
 * rejects every fragment after the first frame and the glass goes
 * completely black. Restoring the flag ahead of the transmission pass
 * (priority -1 runs before drei's default 0) is the whole fix.
 */
function RestoreAutoClear() {
  useFrame((state) => {
    state.gl.autoClear = true;
  }, -1);
  return null;
}

/** Reduced motion renders on demand; nudge it until the glass settles. */
function SettleOnce() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      invalidate();
      if (performance.now() - start < 2400) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [invalidate]);

  return null;
}

function Contents({ metrics, tier, reduced, onReady }: SceneProps) {
  const synced = useRef(0);
  const readyAt = useRef<number | null>(null);
  const clock = useThree((state) => state.clock);
  const pointer = usePointerTracking(reduced);
  const target = metrics.lines.length;

  const onSynced = () => {
    synced.current += 1;
    if (synced.current < target || readyAt.current !== null) return;
    // Two frames of grace so the transmission buffer has something in it.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        readyAt.current = clock.elapsedTime;
        onReady();
      }),
    );
  };

  return (
    <>
      <color attach="background" args={[INK]} />
      {tier === "full" && <RestoreAutoClear />}
      <Studio tier={tier} />
      <PointerKey reduced={reduced} pointer={pointer} />
      <Rig reduced={reduced} />
      {reduced && <SettleOnce />}

      <TestPlate metrics={metrics} />
      <Headline metrics={metrics} onSynced={onSynced} />
      <Lens
        tier={tier}
        reduced={reduced}
        metrics={metrics}
        readyAt={readyAt}
        pointer={pointer}
      />

      {tier === "full" && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <DepthOfField
            focusDistance={0.117}
            focalLength={0.06}
            bokehScale={3.4}
            height={BUFFERS.full.dof}
          />
        </EffectComposer>
      )}
    </>
  );
}

export default function LensScene({
  metrics,
  tier,
  reduced,
  onReady,
  onLost,
  paused,
}: SceneProps & { paused: boolean; onLost: () => void }) {
  const capture = captureMode();
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  return (
    <Canvas
      flat
      dpr={capture ? 1 : tier === "full" ? [1, 1.5] : [1, 1]}
      frameloop={paused ? "never" : reduced ? "demand" : "always"}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 60 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: capture,
        toneMapping: NoToneMapping,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        /* R3F calls forceContextLoss() when it tears a canvas down, which
           React does routinely — Strict Mode remounts every effect once in
           development. So a lost context only counts as a real failure if
           this instance is still mounted and its canvas is still in the
           document a moment later. */
        const element = gl.domElement;
        element.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            window.setTimeout(() => {
              if (alive.current && element.isConnected) onLost();
            }, 500);
          },
          { once: true },
        );
      }}
    >
      <Contents
        metrics={metrics}
        tier={tier}
        reduced={reduced}
        onReady={onReady}
      />
    </Canvas>
  );
}
