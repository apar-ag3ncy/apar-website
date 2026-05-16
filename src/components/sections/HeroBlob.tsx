/**
 * components/sections/HeroBlob.tsx
 *
 * A rotating Three.js icosahedron with noise-displaced vertices, sitting
 * behind the hero headline. The mesh rotates passively and tilts toward the
 * cursor. Pure raw three.js (no R3F) to stay consistent with the rest of the
 * project's WebGL helpers.
 *
 * Graceful degradation: if WebGL fails or reduced-motion is set, the host
 * stays empty (the hero still has its grid + glow backdrop).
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

export interface HeroBlobProps {
  className?: string;
  /** Tailwind/inline-style color override for the mesh. Default brand orange. */
  color?: string;
  /** Background ambient color (for the additive rim). */
  glow?: string;
}

export function HeroBlob({
  className,
  color = "#FF6B35",
  glow = "#FFB088",
}: HeroBlobProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;

    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createRenderer({ container: host, antialias: true });
    } catch {
      return;
    }

    const { scene, camera } = createScene({ cameraZ: 3.4, fov: 45 });

    // Soft three-point lighting for the matte-orange look.
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(new THREE.Color(color), 1.2);
    key.position.set(2, 2, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(new THREE.Color(glow), 0.7);
    rim.position.set(-3, -1, -2);
    scene.add(rim);

    // Icosahedron with enough subdivisions for smooth displacement.
    const geometry = new THREE.IcosahedronGeometry(1, 64);

    const uniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    };

    // Custom shader: low-cost 3D noise to displace vertices.
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uHover;
        varying vec3 vNormal;
        varying float vDisp;

        // Hash + value noise — cheap and smooth enough for displacement.
        vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
        vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
        vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
        float snoise(vec3 v){
          const vec2 C=vec2(1.0/6.0,1.0/3.0);
          const vec4 D=vec4(0.0,0.5,1.0,2.0);
          vec3 i=floor(v+dot(v,C.yyy));
          vec3 x0=v-i+dot(i,C.xxx);
          vec3 g=step(x0.yzx,x0.xyz);
          vec3 l=1.0-g;
          vec3 i1=min(g.xyz,l.zxy);
          vec3 i2=max(g.xyz,l.zxy);
          vec3 x1=x0-i1+C.xxx;
          vec3 x2=x0-i2+C.yyy;
          vec3 x3=x0-D.yyy;
          i=mod289(i);
          vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
          float n_=0.142857142857;
          vec3 ns=n_*D.wyz-D.xzx;
          vec4 j=p-49.0*floor(p*ns.z*ns.z);
          vec4 x_=floor(j*ns.z);
          vec4 y_=floor(j-7.0*x_);
          vec4 x=x_*ns.x+ns.yyyy;
          vec4 y=y_*ns.x+ns.yyyy;
          vec4 h=1.0-abs(x)-abs(y);
          vec4 b0=vec4(x.xy,y.xy);
          vec4 b1=vec4(x.zw,y.zw);
          vec4 s0=floor(b0)*2.0+1.0;
          vec4 s1=floor(b1)*2.0+1.0;
          vec4 sh=-step(h,vec4(0.0));
          vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
          vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
          vec3 p0=vec3(a0.xy,h.x);
          vec3 p1=vec3(a0.zw,h.y);
          vec3 p2=vec3(a1.xy,h.z);
          vec3 p3=vec3(a1.zw,h.w);
          vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
          p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
          vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
          m=m*m;
          return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
        }

        void main() {
          vec3 pos = position;
          float n = snoise(pos * 1.6 + vec3(uTime * 0.25));
          float disp = n * (0.18 + 0.18 * uHover);
          pos += normal * disp;
          vDisp = disp;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying float vDisp;
        void main() {
          // Simple lambert + fresnel rim.
          vec3 lightDir = normalize(vec3(0.6, 0.9, 0.8));
          float lambert = clamp(dot(vNormal, lightDir), 0.0, 1.0);
          float fresnel = pow(1.0 - clamp(vNormal.z, 0.0, 1.0), 2.5);
          vec3 base = uColor * (0.35 + 0.7 * lambert);
          vec3 rim = mix(uColor, vec3(1.0), 0.85) * fresnel * 0.9;
          // Slight darkening in valleys, lift on crests.
          base += vDisp * 0.4 * uColor;
          gl_FragColor = vec4(base + rim, 1.0);
        }
      `,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Mouse tilt — convert client-space mouse to a normalized tilt.
    const tiltTarget = new THREE.Vector2();
    const tiltCurrent = new THREE.Vector2();
    let hoverTarget = 0;
    let hoverCurrent = 0;

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      // Distance-based hover: ramps up as cursor approaches the blob.
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      tiltTarget.set(dx, dy);
      const d = Math.min(1, Math.hypot(dx, dy));
      hoverTarget = 1 - d;
    };
    const onLeave = () => {
      tiltTarget.set(0, 0);
      hoverTarget = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    const start = performance.now();
    const stop = startAnimationLoop((now) => {
      const t = (now - start) / 1000;
      uniforms.uTime.value = t;
      hoverCurrent = lerp(hoverCurrent, hoverTarget, 0.05);
      uniforms.uHover.value = hoverCurrent;
      tiltCurrent.lerp(tiltTarget, 0.06);

      mesh.rotation.x = tiltCurrent.y * 0.4 + Math.sin(t * 0.4) * 0.05;
      mesh.rotation.y = t * 0.18 + tiltCurrent.x * 0.6;

      resizeRenderer(renderer, camera, host);
      renderer.render(scene, camera);
    });

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      stop();
      disposeScene(scene, renderer);
    };
  }, [color, glow]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={className}
      style={{ contain: "layout paint" }}
    />
  );
}
