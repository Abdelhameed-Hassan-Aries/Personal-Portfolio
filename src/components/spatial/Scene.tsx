"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid } from "@react-three/drei";
import * as THREE from "three";
import {
  STANDOFF,
  STATION_COUNT,
  TOTAL_DEPTH,
  cameraZ,
  clamp01,
  stationZ,
  travel,
} from "./travel";

const VOID = "#0e0e10";
const STRUCTURE = "#44444d";
const WALL = "#15151a";
const SODIUM = "#ff9b54";

const BAY = 7.5;
const HALL_HALF = 13.6;
const FLOOR_Y = -3.4;
const CEIL_Y = 8.35;
const HALL_H = CEIL_Y - FLOOR_Y;
const HALL_MID_Y = (CEIL_Y + FLOOR_Y) / 2;
const HALL_START = 18;
const HALL_END = -(TOTAL_DEPTH + 44);
const HALL_LENGTH = HALL_START - HALL_END;
const HALL_CENTER_Z = (HALL_START + HALL_END) / 2;

/* ── side walls: the surfaces the travelling light slides across ───────── */

function Walls() {
  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (HALL_HALF + 0.7), HALL_MID_Y, HALL_CENTER_Z]}
          rotation={[0, side * -Math.PI * 0.5, 0]}
        >
          <planeGeometry args={[HALL_LENGTH, HALL_H + 14]} />
          <meshStandardMaterial
            color={WALL}
            roughness={1}
            metalness={0}
            side={THREE.FrontSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── the colonnade: repeating columns + overhead beams ─────────────────── */

function Colonnade() {
  const column = useMemo(() => new THREE.BoxGeometry(0.5, HALL_H, 0.5), []);
  const beam = useMemo(
    () => new THREE.BoxGeometry(HALL_HALF * 2, 0.26, 0.44),
    [],
  );
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: STRUCTURE,
        roughness: 0.8,
        metalness: 0,
      }),
    [],
  );

  useEffect(
    () => () => {
      column.dispose();
      beam.dispose();
      material.dispose();
    },
    [column, beam, material],
  );

  const bays = useMemo(() => {
    const out: number[] = [];
    for (let z = HALL_START; z > HALL_END; z -= BAY) out.push(z);
    return out;
  }, []);

  return (
    <group>
      {bays.map((z, i) => (
        <group key={z}>
          <mesh
            geometry={column}
            material={material}
            position={[-HALL_HALF, HALL_MID_Y, z]}
          />
          <mesh
            geometry={column}
            material={material}
            position={[HALL_HALF, HALL_MID_Y, z]}
          />
          {i % 2 === 0 && (
            <mesh geometry={beam} material={material} position={[0, CEIL_Y, z]} />
          )}
        </group>
      ))}
    </group>
  );
}

/* ── shaders ───────────────────────────────────────────────────────────── */

const passUv = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** A soft column of light falling from the lintel. */
const shaftFrag = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float x = abs(vUv.x - 0.5) * 2.0;
    float across = pow(1.0 - smoothstep(0.0, 1.0, x), 1.4);
    float down = pow(vUv.y, 2.4) * (1.0 - smoothstep(0.94, 1.0, vUv.y));
    gl_FragColor = vec4(uColor, across * down * uOpacity);
  }
`;

/** The warm pool the shaft leaves on the floor — the arrival spot. */
const poolFrag = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(1.0 - smoothstep(0.0, 1.0, d), 2.2);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

/* ── a station ─────────────────────────────────────────────────────────── */

const PORTAL_HALF = 8.4;

function Station({ index }: { index: number }) {
  const z = stationZ(index);
  const sill = useRef<THREE.MeshStandardMaterial>(null);
  const strips = useRef<THREE.MeshStandardMaterial>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);
  const shaft = useRef<THREE.ShaderMaterial>(null);
  const pool = useRef<THREE.ShaderMaterial>(null);

  const shaftUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#ffb27a") },
      uOpacity: { value: 0.05 },
    }),
    [],
  );
  const poolUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#ff9b54") },
      uOpacity: { value: 0.05 },
    }),
    [],
  );

  useFrame(() => {
    const near = clamp01(
      1 - Math.abs(travel.eased * (STATION_COUNT - 1) - index) / 0.9,
    );
    const eased = near * near * (3 - 2 * near);
    if (sill.current) sill.current.emissiveIntensity = 0.07 + eased * 0.4;
    if (strips.current) strips.current.emissiveIntensity = 0.1 + eased * 0.7;
    if (slot.current) slot.current.emissiveIntensity = 0.16 + eased * 1.05;
    if (shaft.current) shaft.current.uniforms.uOpacity.value = 0.03 + eased * 0.1;
    if (pool.current) pool.current.uniforms.uOpacity.value = 0.03 + eased * 0.14;
  });

  return (
    <group position={[0, 0, z]}>
      {/* jambs */}
      {[-PORTAL_HALF, PORTAL_HALF].map((x) => (
        <mesh key={x} position={[x, HALL_MID_Y, 0]}>
          <boxGeometry args={[0.34, HALL_H, 0.55]} />
          <meshStandardMaterial color={STRUCTURE} roughness={0.75} metalness={0} />
        </mesh>
      ))}

      {/* lintel */}
      <mesh position={[0, CEIL_Y + 0.16, 0]}>
        <boxGeometry args={[PORTAL_HALF * 2 + 0.34, 0.55, 0.75]} />
        <meshStandardMaterial color={STRUCTURE} roughness={0.75} metalness={0} />
      </mesh>

      {/* threshold line on the floor — the wayfinding cue */}
      <mesh position={[0, FLOOR_Y + 0.02, 0]}>
        <boxGeometry args={[PORTAL_HALF * 2 - 0.6, 0.03, 0.1]} />
        <meshStandardMaterial
          ref={sill}
          color="#7d4a26"
          emissive={SODIUM}
          emissiveIntensity={0.1}
          roughness={0.5}
        />
      </mesh>

      {/* transverse slot in the ceiling — you see the station arrive overhead */}
      <mesh position={[0, CEIL_Y - 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PORTAL_HALF * 1.7, 0.8]} />
        <meshStandardMaterial
          ref={slot}
          color="#e8b48a"
          emissive="#ffb87f"
          emissiveIntensity={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* platform strips on both walls */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (HALL_HALF + 0.6), 2.4, 0]}
          rotation={[0, side * -Math.PI * 0.5, 0]}
        >
          <planeGeometry args={[5.4, 0.12]} />
          <meshStandardMaterial
            ref={side === 1 ? strips : undefined}
            color="#b96b39"
            emissive={SODIUM}
            emissiveIntensity={0.2}
            roughness={0.6}
          />
        </mesh>
      ))}

      {/* light shaft */}
      <mesh position={[0, HALL_MID_Y + 0.2, 0.6]}>
        <planeGeometry args={[PORTAL_HALF * 1.35, HALL_H]} />
        <shaderMaterial
          ref={shaft}
          vertexShader={passUv}
          fragmentShader={shaftFrag}
          uniforms={shaftUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>

      {/* pool on the floor */}
      <mesh position={[0, FLOOR_Y + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[19, 19]} />
        <shaderMaterial
          ref={pool}
          vertexShader={passUv}
          fragmentShader={poolFrag}
          uniforms={poolUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>
    </group>
  );
}

/* ── camera rig ────────────────────────────────────────────────────────── */

/** Hold a constant horizontal field of view so the portal stays framed. */
function fovForAspect(aspect: number) {
  if (aspect >= 1.42) return 54;
  return (2 * Math.atan(20.5 / 2 / aspect / STANDOFF) * 180) / Math.PI;
}

function Rig() {
  const lamp = useRef<THREE.PointLight>(null);
  const clock = useRef(0);
  const lastFov = useRef(0);

  useFrame((state, rawDt) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const fov = fovForAspect(aspect);
    if (Math.abs(fov - lastFov.current) > 0.01) {
      lastFov.current = fov;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    const dt = Math.min(rawDt, 0.1);
    clock.current += dt;
    const t = clock.current;
    const z = cameraZ(travel.eased);

    camera.position.set(
      Math.sin(t * 0.21) * 0.3 + travel.pointerX * 1.1,
      0.55 + Math.sin(t * 0.16) * 0.18 + travel.pointerY * -0.6,
      z,
    );
    camera.lookAt(travel.pointerX * 2.1, 1.1 + travel.pointerY * -1.2, z - 14);

    if (lamp.current) lamp.current.position.set(0, 4.2, z - 2.5);
  });

  return (
    <pointLight
      ref={lamp}
      color="#ffc9a2"
      intensity={16}
      distance={26}
      decay={1.6}
    />
  );
}

/* ── pause the loop when the tab is hidden ─────────────────────────────── */

function Visibility() {
  const set = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const sync = () => set(document.hidden ? "never" : "always");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [set]);
  return null;
}

/* ── scene ─────────────────────────────────────────────────────────────── */

export default function Scene() {
  return (
    <Canvas
      aria-hidden="true"
      tabIndex={-1}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 54, near: 0.1, far: 320, position: [0, 0.55, STANDOFF] }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[VOID]} />
      <fogExp2 attach="fog" args={[VOID, 0.0215]} />

      <ambientLight intensity={0.8} color="#cfc9c1" />
      <directionalLight position={[9, 16, 8]} intensity={0.5} color="#fff4e8" />
      {/* cool counter-light so structure separates from the fog */}
      <directionalLight
        position={[-10, 6, -24]}
        intensity={0.34}
        color="#b7c3d2"
      />

      <Visibility />
      <Rig />

      <Grid
        position={[0, FLOOR_Y, 0]}
        args={[220, 220]}
        cellSize={2}
        cellThickness={0.7}
        cellColor="#2f2f36"
        sectionSize={10}
        sectionThickness={1.35}
        sectionColor="#565663"
        fadeDistance={72}
        fadeStrength={1}
        infiniteGrid
        followCamera
        side={THREE.DoubleSide}
      />
      <Grid
        position={[0, CEIL_Y + 1.1, 0]}
        args={[220, 220]}
        cellSize={7.5}
        cellThickness={0.6}
        cellColor="#212127"
        sectionSize={30}
        sectionThickness={0.9}
        sectionColor="#2f2f37"
        fadeDistance={48}
        fadeStrength={1.4}
        infiniteGrid
        followCamera
        side={THREE.DoubleSide}
      />

      <Walls />
      <Colonnade />
      {Array.from({ length: STATION_COUNT }, (_, i) => (
        <Station key={i} index={i} />
      ))}
    </Canvas>
  );
}
