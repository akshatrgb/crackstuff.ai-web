"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type Variant = "wave" | "ripple" | "ribbons" | "terrain" | "globe" | "vortex";
type SheetVariant = Exclude<Variant, "globe">;

/** Where a point of the sheet goes: `u`,`v` run 0..1 across it, `t` is seconds. Writes into `p` at `k`. */
type Shape = (p: Float32Array, k: number, u: number, v: number, t: number) => void;

const SHAPES: Record<SheetVariant, Shape> = {
  // The hero: a voice travelling along the sheet.
  wave: (p, k, u, v, t) => {
    const x = (u - 0.5) * 22;
    const z = (v - 0.5) * 9;
    const voice = Math.exp(-((x - Math.sin(t * 0.5) * 5) ** 2) / 8);
    p[k] = x;
    p[k + 1] = Math.sin(x * 0.7 + t * 1.2) * 0.35 + Math.cos(z * 1.1 + t * 0.8) * 0.25 + voice * Math.sin(x * 3.2 - t * 5) * 0.7;
    p[k + 2] = z;
  },
  // Rings spreading out from the middle, like a sound being heard.
  ripple: (p, k, u, v, t) => {
    const x = (u - 0.5) * 22;
    const z = (v - 0.5) * 12;
    const r = Math.hypot(x, z);
    p[k] = x;
    p[k + 1] = Math.sin(r * 1.8 - t * 2.2) * 0.7 * Math.exp(-r / 9);
    p[k + 2] = z;
  },
  // Twisting strands crossing the screen.
  ribbons: (p, k, u, v, t) => {
    const x = (u - 0.5) * 22;
    const strand = Math.floor(v * 5);
    const spread = v * 5 - strand - 0.5;
    p[k] = x;
    p[k + 1] = Math.sin(x * 0.45 + t * 0.7 + strand * 1.3) * 1.5 + spread * Math.cos(x * 0.3 + t * 0.4) * 0.9 + (strand - 2) * 0.8;
    p[k + 2] = spread * 1.5;
  },
  // Slow hills.
  terrain: (p, k, u, v, t) => {
    const x = (u - 0.5) * 24;
    const z = (v - 0.5) * 14;
    p[k] = x;
    p[k + 1] = Math.sin(x * 0.5 + t * 0.35) * Math.cos(z * 0.7 - t * 0.25) * 1.2 - 1.2;
    p[k + 2] = z;
  },
  // Circles turning toward the centre.
  vortex: (p, k, u, v, t) => {
    const r = 1.2 + v * 8;
    const a = u * Math.PI * 2 + t * (0.25 - v * 0.18);
    p[k] = Math.cos(a) * r;
    p[k + 1] = Math.sin(r * 1.6 - t * 1.8) * 0.3 + v * 1.4 - 1;
    p[k + 2] = Math.sin(a) * r * 0.6;
  },
};

/** A soft round dot; without it points are drawn as squares. */
function useDot() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

const RADIUS = 3.2;
const VIEW = new THREE.Vector3(0, 3.2, 8).normalize();

/** A true sphere (evenly spread points, bright rim, quiet middle so text stays readable) with two orbits. */
function Globe({ count, still, opacity }: { count: number; still: boolean; opacity: number }) {
  const group = useRef<THREE.Group>(null);
  const ref = useRef<THREE.Points>(null);
  const orbits = useRef<THREE.Group>(null);
  const dot = useDot();
  const width = useThree((state) => state.viewport.width);

  const { positions, colors, rings } = useMemo(() => {
    const violet = new THREE.Color("#8b7cff");
    const green = new THREE.Color("#3ddc84");
    const c = new THREE.Color();
    const ring = (radius: number, n: number) => {
      const p = new Float32Array(n * 3);
      const col = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        p.set([Math.cos(a) * radius, 0, Math.sin(a) * radius], i * 3);
        c.lerpColors(violet, green, (Math.cos(a) + 1) / 2);
        // A comet tail: brightest at the head, fading around the circle.
        col.set([c.r, c.g, c.b, 0.12 + 0.88 * (i / n) ** 4], i * 4);
      }
      return { p, col };
    };
    return { positions: new Float32Array(count * 3), colors: new Float32Array(count * 4), rings: [ring(RADIUS * 1.16, 420), ring(RADIUS * 1.3, 480)] };
  }, [count]);

  useFrame(({ clock }) => {
    const geometry = ref.current?.geometry;
    if (!geometry) return;
    const t = still ? 1.5 : clock.elapsedTime;
    const p = geometry.attributes.position.array as Float32Array;
    const col = geometry.attributes.color.array as Float32Array;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count;
      const flat = Math.sqrt(1 - y * y);
      const a = i * golden + t * 0.12;
      const x = Math.cos(a) * flat;
      const z = Math.sin(a) * flat;
      p[i * 3] = x * RADIUS;
      p[i * 3 + 1] = y * RADIUS;
      p[i * 3 + 2] = z * RADIUS;
      const facing = x * VIEW.x + y * VIEW.y + z * VIEW.z;
      const rim = (1 - Math.abs(facing)) ** 2;
      // A band of light that sweeps down the surface.
      const band = Math.exp(-((y - Math.sin(t * 0.6)) ** 2) / 0.012);
      const mix = (x + 1) / 2;
      col[i * 4] = 0.258 + (0.046 - 0.258) * mix;
      col[i * 4 + 1] = 0.202 + (0.716 - 0.202) * mix;
      col[i * 4 + 2] = 1 + (0.231 - 1) * mix;
      col[i * 4 + 3] = Math.min(1, (facing > 0 ? 0.2 : 0.07) + rim * 1.2 + band * 0.55);
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    orbits.current?.children.forEach((tilt, i) => (tilt.children[0].rotation.y = t * (i ? -0.35 : 0.5)));
  });

  return (
    <group ref={group} scale={Math.min(1, Math.max(0.55, width / 9))}>
      <points ref={ref} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 4]} />
        </bufferGeometry>
        <pointsMaterial map={dot} size={0.075} vertexColors transparent opacity={opacity} depthWrite={false} />
      </points>
      <group ref={orbits}>
        {rings.map((ring, i) => (
          <group key={i} rotation={[i ? -0.45 : 0.4, 0, i ? 0.35 : -0.25]}>
            <points>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[ring.p, 3]} />
                <bufferAttribute attach="attributes-color" args={[ring.col, 4]} />
              </bufferGeometry>
              <pointsMaterial map={dot} size={0.06} vertexColors transparent opacity={opacity} depthWrite={false} />
            </points>
          </group>
        ))}
      </group>
    </group>
  );
}

/** A sheet of points: violet for the interviewer, green for you. */
function Points({ cols, rows, still, variant, opacity }: { cols: number; rows: number; still: boolean; variant: SheetVariant; opacity: number }) {
  const dot = useDot();
  // The hero keeps its original square points.
  const round = variant !== "wave";
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(cols * rows * 3);
    const colors = new Float32Array(cols * rows * 3);
    const a = new THREE.Color("#8b7cff");
    const b = new THREE.Color("#3ddc84");
    const c = new THREE.Color();
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const k = (i * rows + j) * 3;
        SHAPES[variant](positions, k, i / (cols - 1), j / (rows - 1), 1.5);
        c.lerpColors(a, b, i / (cols - 1)).toArray(colors, k);
      }
    return { positions, colors };
  }, [cols, rows, variant]);

  useFrame(({ clock, pointer, camera }) => {
    const geometry = ref.current?.geometry;
    if (!geometry) return;
    const t = still ? 1.5 : clock.elapsedTime;
    const p = geometry.attributes.position.array as Float32Array;
    const shape = SHAPES[variant];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) shape(p, (i * rows + j) * 3, i / (cols - 1), j / (rows - 1), t);
    geometry.attributes.position.needsUpdate = true;
    if (!still) {
      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.03;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial map={round ? dot : null} size={round ? 0.08 : 0.055} vertexColors transparent opacity={opacity} depthWrite={false} />
    </points>
  );
}

function hasWebGL() {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

export default function WaveField({ variant = "wave", opacity = 0.85 }: { variant?: Variant; opacity?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [{ small, still, webgl }] = useState(() => ({
    small: window.innerWidth < 768,
    still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    webgl: hasWebGL(),
  }));

  // Stop rendering once it is scrolled away, to spare phone batteries.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} className={`absolute inset-0 ${variant === "globe" ? "lg:-translate-x-[30%]" : ""}`} aria-hidden>
      {variant === "globe" && (
        <div className="absolute top-1/2 left-1/2 aspect-square h-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(139_124_255/0.16),rgb(61_220_132/0.05)_65%,transparent)]" />
      )}
      {webgl && (
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 3.2, 8], fov: 50 }}
          frameloop={still ? "demand" : visible ? "always" : "never"}
          eventSource={document.body}
          eventPrefix="client"
        >
          {variant === "globe" ? (
            <Globe count={small ? 3200 : 7000} still={still} opacity={opacity} />
          ) : (
            <Points cols={small ? 90 : 180} rows={small ? 34 : 56} still={still} variant={variant} opacity={opacity} />
          )}
        </Canvas>
      )}
    </div>
  );
}
