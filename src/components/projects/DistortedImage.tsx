/**
 * components/projects/DistortedImage.tsx
 *
 * Lusion-style hover distortion. A still <img> renders for SSR + fallback. On
 * client mount (skipped on touch / reduced-motion / weak GL), we layer a
 * Three.js canvas on top that samples the same image as a texture and applies:
 *
 *   - a radial ripple originating at the cursor
 *   - a tiny RGB-channel offset toward the cursor (chromatic aberration)
 *   - a smooth "hover strength" uniform that lerps to 0 on leave
 *
 * The canvas is only visible while the parent receives pointer events; the
 * underlying <img> handles initial paint, lazy loading, and screen readers.
 */

"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import {
  createRenderer,
  createScene,
  disposeScene,
  lerp,
  prefersReducedMotion,
  resizeRenderer,
  startAnimationLoop,
} from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface DistortedImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Max ripple amplitude in UV units. Default 0.06. */
  amplitude?: number;
}

export function DistortedImage({
  src,
  alt,
  className,
  amplitude = 0.06,
}: DistortedImageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    const wrap = wrapRef.current;
    const host = canvasHostRef.current;
    const img = imgRef.current;
    if (!wrap || !host || !img) return;

    // Try WebGL renderer; bail silently if unsupported.
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createRenderer({ container: host, antialias: false });
    } catch {
      return;
    }

    const { scene, camera } = createScene({ cameraZ: 1, fov: 50 });
    // Orthographic-ish framing: position camera so plane fits perfectly.
    camera.position.z = 1;

    const loader = new THREE.TextureLoader();
    let texture: THREE.Texture | null = null;

    // Mouse + hover state (uv space, 0..1, 0.5 = center).
    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uAmplitude: { value: amplitude },
      uAspect: { value: 1 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2, 32, 32);
    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uTexture;
        uniform float uTime;
        uniform float uHover;
        uniform float uAmplitude;
        uniform float uAspect;
        uniform vec2 uMouse;
        varying vec2 vUv;

        void main() {
          // Distance from cursor, aspect-corrected so the ripple stays circular.
          vec2 toMouse = vUv - uMouse;
          toMouse.x *= uAspect;
          float dist = length(toMouse);

          // Travelling ripple: positive while the wave is "fresh".
          float wave = sin(dist * 18.0 - uTime * 4.0) * exp(-dist * 4.5);
          vec2 dir = normalize(toMouse + 0.0001);
          vec2 offset = dir * wave * uAmplitude * uHover;

          // Sample with a tiny per-channel shift toward the cursor.
          float shift = 0.006 * uHover;
          float r = texture2D(uTexture, vUv - offset + dir * shift).r;
          float g = texture2D(uTexture, vUv - offset).g;
          float b = texture2D(uTexture, vUv - offset - dir * shift).b;
          float a = texture2D(uTexture, vUv - offset).a;
          gl_FragColor = vec4(r, g, b, a);
        }
      `,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let aspect = 1;
    const fitCamera = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      aspect = w / h;
      uniforms.uAspect.value = aspect;
      // Frustum that exactly contains a 2x2 plane at distance 1.
      camera.fov = 2 * Math.atan(1) * (180 / Math.PI);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };

    let active = false;
    let hoverTarget = 0;
    let hoverCurrent = 0;
    const mouseTarget = new THREE.Vector2(0.5, 0.5);
    const mouseCurrent = new THREE.Vector2(0.5, 0.5);

    const onEnter = () => {
      active = true;
      hoverTarget = 1;
    };
    const onLeave = () => {
      active = false;
      hoverTarget = 0;
    };
    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      // Three's UV origin is bottom-left, so invert Y.
      const y = 1 - (e.clientY - rect.top) / rect.height;
      mouseTarget.set(x, y);
    };

    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointermove", onMove, { passive: true });

    // Load the image once the underlying <img> has decoded it (we share its
    // cache) and only then start rendering the canvas.
    const ensureTexture = () =>
      new Promise<void>((resolve) => {
        loader.load(
          src,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            texture = tex;
            uniforms.uTexture.value = tex;
            host.style.opacity = "1";
            resolve();
          },
          undefined,
          () => resolve(),
        );
      });

    let stop: (() => void) | null = null;
    void ensureTexture().then(() => {
      fitCamera();
      const start = performance.now();
      stop = startAnimationLoop((now) => {
        // Only advance shader time while actively hovered (or recently),
        // to avoid burning GPU on every card on screen.
        hoverCurrent = lerp(hoverCurrent, hoverTarget, 0.12);
        mouseCurrent.lerp(mouseTarget, 0.18);
        uniforms.uHover.value = hoverCurrent;
        uniforms.uMouse.value.copy(mouseCurrent);
        if (active || hoverCurrent > 0.01) {
          uniforms.uTime.value = (now - start) / 1000;
        }
        if (resizeRenderer(renderer, camera, host)) fitCamera();
        renderer.render(scene, camera);
      });
    });

    const resizeObserver = new ResizeObserver(() => fitCamera());
    resizeObserver.observe(host);

    return () => {
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointermove", onMove);
      resizeObserver.disconnect();
      stop?.();
      if (texture) texture.dispose();
      disposeScene(scene, renderer);
    };
  }, [src, amplitude]);

  return (
    <div ref={wrapRef} className={cn("relative overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        ref={canvasHostRef}
        aria-hidden
        className="absolute inset-0 h-full w-full pointer-events-none opacity-0 transition-opacity duration-300"
        style={{ transitionDelay: "100ms" }}
      />
    </div>
  );
}
