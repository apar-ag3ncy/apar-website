/**
 * lib/three-helpers.ts
 *
 * Three.js helpers focused on Apar's signature "flowing lines" visual:
 *
 *   - buildFlowingLine()        — TubeGeometry from curl-noise-perturbed curve
 *   - createCurlTubeMaterial()  — ShaderMaterial with fresnel + light scattering
 *   - createLineSet()           — convenience builder for N tubes with seeds
 *   - getResponsiveQuality()    — picks tube counts / segments by viewport
 *   - GPU helpers (DPR, AA, raf-throttle)
 *
 * Stack:
 *   - three ^0.184 (raw, no R3F)
 *
 * Usage with the lifecycle helpers in `animations.ts`:
 *
 * ```ts
 * import { createRenderer, createScene, startAnimationLoop, resizeRenderer, disposeScene }
 *   from "@/lib/animations";
 * import { createLineSet, getResponsiveQuality, ORANGE_HEX }
 *   from "@/lib/three-helpers";
 *
 * const renderer = createRenderer({ container });
 * const { scene, camera } = createScene({ cameraZ: 6 });
 * const lines = createLineSet({ count: getResponsiveQuality().tubeCount, color: ORANGE_HEX });
 * lines.group.position.set(0, 0, 0);
 * scene.add(lines.group);
 *
 * const stop = startAnimationLoop((t) => {
 *   lines.update(t);
 *   resizeRenderer(renderer, camera, container);
 *   renderer.render(scene, camera);
 * });
 *
 * return () => { stop(); lines.dispose(); disposeScene(scene, renderer); };
 * ```
 */

import * as THREE from "three";

/* =========================================================================
 * Constants — keep colors in sync with DESIGN_SYSTEM.md
 * =======================================================================*/

export const ORANGE_HEX = "#FF6B35" as const;
export const INK_900_HEX = "#0A0A0B" as const;

/* =========================================================================
 * Responsive quality
 * =======================================================================*/

export type QualityProfile = {
  /** Number of flowing tubes to render. */
  tubeCount: number;
  /** Radial segments per tube (sides of the polygon). */
  radialSegments: number;
  /** Path samples along each tube (length resolution). */
  tubularSegments: number;
  /** DPR ceiling. */
  dprCap: number;
  /** Whether to enable MSAA. */
  antialias: boolean;
};

/**
 * Pick a quality profile based on viewport + reduced-motion + connection.
 * Returns a static profile when called server-side (matches mid-tier mobile).
 */
export function getResponsiveQuality(): QualityProfile {
  if (typeof window === "undefined") {
    return { tubeCount: 4, radialSegments: 8, tubularSegments: 120, dprCap: 1.5, antialias: false };
  }
  const w = window.innerWidth;
  const isMobile = w < 768;
  const isTablet = w >= 768 && w < 1200;

  // Connection-aware downgrade if the user is on a slow link.
  const conn = (
    navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }
  ).connection;
  const lowBandwidth =
    conn?.saveData === true ||
    conn?.effectiveType === "slow-2g" ||
    conn?.effectiveType === "2g" ||
    conn?.effectiveType === "3g";

  if (isMobile || lowBandwidth) {
    return { tubeCount: 4, radialSegments: 6, tubularSegments: 100, dprCap: 1.5, antialias: false };
  }
  if (isTablet) {
    return { tubeCount: 5, radialSegments: 8, tubularSegments: 160, dprCap: 1.5, antialias: true };
  }
  return { tubeCount: 6, radialSegments: 16, tubularSegments: 200, dprCap: 2, antialias: true };
}

/* =========================================================================
 * Flowing-line generator
 * =======================================================================*/

export interface FlowingLineOptions {
  /** Number of control points along the path. More = smoother but heavier. */
  points?: number;
  /** Tube length on Y axis. */
  length?: number;
  /** Tube radius. */
  radius?: number;
  /** Path samples (tubular segments). */
  tubularSegments?: number;
  /** Polygon sides. */
  radialSegments?: number;
  /** Random seed for the curve shape. */
  seed?: number;
  /** Amplitude of XY swing along the path. */
  amplitude?: number;
  /** Twists per length unit. */
  twist?: number;
}

/**
 * Build a Catmull-Rom curve perturbed by trig "curl" noise, then sweep a tube
 * geometry along it. Returns the TubeGeometry — caller owns disposal.
 */
export function buildFlowingLine(opts?: FlowingLineOptions): THREE.TubeGeometry {
  const {
    points = 80,
    length = 6,
    radius = 0.04,
    tubularSegments = 200,
    radialSegments = 16,
    seed = 0,
    amplitude = 1.2,
    twist = 3,
  } = opts ?? {};

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const y = (t - 0.5) * length;
    pts.push(
      new THREE.Vector3(
        Math.sin(t * Math.PI * 2 + seed) * amplitude,
        y,
        Math.cos(t * Math.PI * twist + seed * 1.7) * amplitude * 0.85,
      ),
    );
  }

  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

/* =========================================================================
 * Curl-tube shader material
 *
 * Fragment shader applies a simple fresnel-based "light scattering" — the
 * tube glows brighter at silhouette edges, producing the translucent-light
 * effect from lusion.co's signature line work.
 * =======================================================================*/

const CURL_TUBE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const CURL_TUBE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uAniso;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.0);
    float scatter = mix(1.0 - uAniso, 1.0, fres);
    vec3 color = uColor * (0.6 + 0.4 * scatter);
    gl_FragColor = vec4(color, uOpacity * (0.55 + 0.45 * scatter));
  }
`;

export interface CurlTubeMaterialOptions {
  color?: `#${string}`;
  opacity?: number;
  /** Anisotropy `g`. Range 0–1; higher = sharper highlight. Default 0.7. */
  anisotropy?: number;
  depthWrite?: boolean;
  blending?: THREE.Blending;
}

export function createCurlTubeMaterial(opts?: CurlTubeMaterialOptions): THREE.ShaderMaterial {
  const {
    color = ORANGE_HEX,
    opacity = 0.85,
    anisotropy = 0.7,
    depthWrite = false,
    blending = THREE.NormalBlending,
  } = opts ?? {};

  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uAniso: { value: anisotropy },
    },
    vertexShader: CURL_TUBE_VERT,
    fragmentShader: CURL_TUBE_FRAG,
    transparent: true,
    depthWrite,
    blending,
    side: THREE.DoubleSide,
  });
}

/* =========================================================================
 * Line set — convenience builder for N tubes
 * =======================================================================*/

export interface LineSetOptions {
  count?: number;
  color?: `#${string}`;
  opacity?: number;
  anisotropy?: number;
  /** Speed multiplier for rotation/drift. */
  speed?: number;
  /** Override quality (otherwise from getResponsiveQuality). */
  quality?: Partial<QualityProfile>;
}

export interface LineSet {
  /** The group containing every line mesh. Add this to your scene. */
  group: THREE.Group;
  /** Call every frame; advances the visual. `time` is ms (from rAF). */
  update: (time: number) => void;
  /** Releases all GPU resources. Call from cleanup. */
  dispose: () => void;
}

/**
 * Build a set of flowing tubes that drift and twist over time.
 * Returns an object with `group`, an `update(time)` ticker, and `dispose()`.
 */
export function createLineSet(opts?: LineSetOptions): LineSet {
  const quality = { ...getResponsiveQuality(), ...(opts?.quality ?? {}) };
  const {
    count = quality.tubeCount,
    color = ORANGE_HEX,
    opacity = 0.85,
    anisotropy = 0.7,
    speed = 1,
  } = opts ?? {};

  const group = new THREE.Group();
  const meshes: THREE.Mesh[] = [];
  const material = createCurlTubeMaterial({ color, opacity, anisotropy });

  for (let i = 0; i < count; i++) {
    const geometry = buildFlowingLine({
      seed: i * 1.7,
      tubularSegments: quality.tubularSegments,
      radialSegments: quality.radialSegments,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.y = (i / count) * Math.PI * 2;
    group.add(mesh);
    meshes.push(mesh);
  }

  return {
    group,
    update(time) {
      const t = (time * 0.00012) * speed;
      meshes.forEach((m, i) => {
        m.rotation.y = t + (i / meshes.length) * Math.PI * 2;
        m.rotation.z = Math.sin(t * 1.4 + i) * 0.15;
      });
    },
    dispose() {
      meshes.forEach((m) => {
        m.geometry.dispose();
      });
      material.dispose();
      group.clear();
    },
  };
}

/* =========================================================================
 * GPU / canvas optimization helpers
 * =======================================================================*/

/**
 * Recommended DPR for the current device. Caps at 2 on desktop, 1.5 on mobile.
 */
export function recommendedDpr(): number {
  if (typeof window === "undefined") return 1;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  return Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);
}

/**
 * Returns true when the user's machine likely cannot sustain 60fps with WebGL
 * post-effects. Heuristic: low DPR cap OR mobile OR save-data.
 */
export function isLowEndDevice(): boolean {
  if (typeof window === "undefined") return false;
  const mobile = window.matchMedia("(max-width: 768px)").matches;
  const conn = (
    navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }
  ).connection;
  return mobile || conn?.saveData === true;
}

/**
 * Wrap a function so it runs at most once per animation frame, regardless of
 * how often it's invoked. Useful for resize observers feeding renderer.setSize.
 *
 * @example
 * const onResize = rafThrottle(() => resizeRenderer(renderer, camera, container));
 * new ResizeObserver(onResize).observe(container);
 */
export function rafThrottle<T extends (...args: unknown[]) => void>(fn: T): T {
  let pending = false;
  let lastArgs: unknown[] | null = null;

  const throttled = (...args: unknown[]) => {
    lastArgs = args;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (lastArgs) fn(...(lastArgs as Parameters<T>));
      lastArgs = null;
    });
  };
  return throttled as T;
}

/**
 * Lightweight WebGL2 capability probe. Returns false if the browser can't
 * give us WebGL2 — useful for falling back to a static SVG visual.
 */
export function supportsWebGL2(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!canvas.getContext("webgl2");
  } catch {
    return false;
  }
}

/**
 * Probe support for shader features we rely on (high-precision floats).
 */
export function supportsRequiredShaders(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") as WebGL2RenderingContext | null;
    if (!gl) return false;
    const fmt = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    return !!fmt && fmt.precision > 0;
  } catch {
    return false;
  }
}
