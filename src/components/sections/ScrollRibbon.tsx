'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

const RIBBON_VERTEX = `
  uniform float uScrollVelocity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 newPos = position;
    float amplitude = 0.3 + abs(uScrollVelocity) * 0.5;
    float frequency = 6.0 + abs(uScrollVelocity) * 2.0;
    float wave = sin(uv.x * frequency + uTime * 2.0) * amplitude;
    float taper = sin(uv.x * 3.14159);
    newPos.y += wave * taper;
    newPos.z += cos(uv.x * frequency * 0.5 + uTime) * amplitude * 0.3 * taper;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

const RIBBON_FRAGMENT = `
  uniform float uScrollProgress;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    float wave = sin(uv.x * 10.0 + uScrollProgress * 6.28) * 0.1;
    uv.y += wave;

    vec3 color1 = vec3(0.15, 0.4, 1.0);
    vec3 color2 = vec3(0.6, 0.2, 0.9);
    vec3 color3 = vec3(0.1, 0.8, 0.7);

    float gradient = uv.x + sin(uTime * 0.5) * 0.2;
    vec3 color = mix(color1, color2, smoothstep(0.0, 0.5, gradient));
    color = mix(color, color3, smoothstep(0.5, 1.0, gradient));

    float edgeFade = smoothstep(0.0, 0.05, uv.y) * smoothstep(1.0, 0.95, uv.y);
    float alpha = edgeFade * smoothstep(0.0, 0.02, uv.x) * smoothstep(1.0, 0.98, uv.x);

    gl_FragColor = vec4(color, alpha * 0.85);
  }
`;

export default function ScrollRibbon() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const scrollVelocity = useRef(0);
  const scrollProgress = useRef(0);
  const animationFrame = useRef<number>(0);
  const glRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    uniforms: Record<string, WebGLUniformLocation | null>;
    time: number;
  } | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const textEl = textRef.current;
    if (!section || !canvas || !textEl) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', (e: { velocity: number }) => {
      scrollVelocity.current = e.velocity * 0.01;
    });

    // WebGL setup
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    function createShader(gl: WebGLRenderingContext, type: number, source: string) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    }

    const vertShader = createShader(gl, gl.VERTEX_SHADER, RIBBON_VERTEX);
    const fragShader = createShader(gl, gl.FRAGMENT_SHADER, RIBBON_FRAGMENT);

    const program = gl.createProgram()!;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    // Ribbon mesh: wide plane, segmented
    const segments = 64;
    const vertices: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * 2 - 1;
      const u = i / segments;
      vertices.push(x * 3, -0.15, 0);
      uvs.push(u, 0);
      vertices.push(x * 3, 0.15, 0);
      uvs.push(u, 1);
    }

    for (let i = 0; i < segments; i++) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

    const uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    const uvLoc = gl.getAttribLocation(program, 'uv');
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    // Projection + model-view matrices (simple orthographic-ish)
    const projLoc = gl.getUniformLocation(program, 'projectionMatrix');
    const mvLoc = gl.getUniformLocation(program, 'modelViewMatrix');

    const proj = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, -1, 0,
      0, 0, 0, 1,
    ]);
    const mv = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, -1, 1,
    ]);
    gl.uniformMatrix4fv(projLoc, false, proj);
    gl.uniformMatrix4fv(mvLoc, false, mv);

    const uniforms = {
      uScrollVelocity: gl.getUniformLocation(program, 'uScrollVelocity'),
      uScrollProgress: gl.getUniformLocation(program, 'uScrollProgress'),
      uTime: gl.getUniformLocation(program, 'uTime'),
    };

    glRef.current = { gl, program, uniforms, time: 0 };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const indexCount = indices.length;

    function render() {
      if (!glRef.current) return;
      const { gl, uniforms, time } = glRef.current;
      glRef.current.time = time + 0.016;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uniforms.uScrollVelocity, scrollVelocity.current);
      gl.uniform1f(uniforms.uScrollProgress, scrollProgress.current);
      gl.uniform1f(uniforms.uTime, glRef.current.time);

      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);

      // Dampen velocity
      scrollVelocity.current *= 0.95;

      animationFrame.current = requestAnimationFrame(render);
    }
    render();

    // GSAP ScrollTrigger for section
    ScrollTrigger.create({
      trigger: section,
      start: 'top 80%',
      end: 'bottom 20%',
      onUpdate: (self) => {
        scrollProgress.current = self.progress;
      },
    });

    // Text reveal animation
    const words = textEl.querySelectorAll('.ribbon-word');
    gsap.set(words, { y: 40, opacity: 0 });

    gsap.to(words, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: textEl,
        start: 'top 75%',
        toggleActions: 'play none none reverse',
      },
    });

    return () => {
      cancelAnimationFrame(animationFrame.current);
      window.removeEventListener('resize', resize);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const headline = 'Bold Ideas, Brought to Life';

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-32"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ transform: 'translate3d(0,0,0)' }}
      />

      <div ref={textRef} className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white leading-tight">
          {headline.split(' ').map((word, i) => (
            <span key={i} className="ribbon-word inline-block mr-[0.3em]">
              {word}
            </span>
          ))}
        </h2>
        <p className="ribbon-word mt-8 text-lg md:text-xl text-white/60 max-w-2xl mx-auto">
          We craft digital experiences that push boundaries and deliver measurable results.
        </p>
      </div>
    </section>
  );
}
