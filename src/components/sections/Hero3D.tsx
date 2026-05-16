'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';
import { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';

const SHAPE_COUNT = 7;

const matteVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const matteFragmentShader = `
  uniform vec3 uColor;
  uniform float uRoughness;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    float diffuse = max(dot(normal, vec3(0.5, 1.0, 0.3)), 0.0);
    float rim = 1.0 - max(dot(viewDir, normal), 0.0);
    rim = pow(rim, 3.0) * 0.4;

    vec3 ambient = uColor * 0.3;
    vec3 color = ambient + uColor * diffuse * 0.7 + rim * uColor * 0.5;

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface ShapeConfig {
  type: 'box' | 'sphere' | 'octahedron';
  position: [number, number, number];
  scale: number;
  color: string;
}

function generateShapes(): ShapeConfig[] {
  const types: ShapeConfig['type'][] = ['box', 'sphere', 'octahedron', 'box', 'sphere', 'octahedron', 'box'];
  const colors = ['#1a1a2e', '#16213e', '#0f3460', '#533483', '#2c2c54', '#474787', '#1e3d59'];

  return types.map((type, i) => ({
    type,
    position: [
      (Math.random() - 0.5) * 6,
      3 + Math.random() * 4,
      (Math.random() - 0.5) * 2,
    ] as [number, number, number],
    scale: 0.4 + Math.random() * 0.5,
    color: colors[i],
  }));
}

function MatteShape({ config }: { config: ShapeConfig }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = useMemo(() => new THREE.Color(config.color), [config.color]);

  const uniforms = useMemo(() => ({
    uColor: { value: color },
    uRoughness: { value: 0.9 },
  }), [color]);

  const geometry = useMemo(() => {
    switch (config.type) {
      case 'box':
        return <boxGeometry args={[1, 1, 1]} />;
      case 'sphere':
        return <sphereGeometry args={[0.6, 32, 32]} />;
      case 'octahedron':
        return <octahedronGeometry args={[0.7]} />;
    }
  }, [config.type]);

  return (
    <RigidBody
      position={config.position}
      restitution={0.3}
      friction={0.8}
      linearDamping={0.5}
      angularDamping={0.3}
    >
      <mesh ref={meshRef} scale={config.scale} castShadow>
        {geometry}
        <shaderMaterial
          vertexShader={matteVertexShader}
          fragmentShader={matteFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
    </RigidBody>
  );
}

function Boundaries() {
  return (
    <>
      {/* Floor */}
      <RigidBody type="fixed" position={[0, -3.5, 0]}>
        <CuboidCollider args={[10, 0.5, 5]} />
      </RigidBody>
      {/* Left wall */}
      <RigidBody type="fixed" position={[-6, 0, 0]}>
        <CuboidCollider args={[0.5, 10, 5]} />
      </RigidBody>
      {/* Right wall */}
      <RigidBody type="fixed" position={[6, 0, 0]}>
        <CuboidCollider args={[0.5, 10, 5]} />
      </RigidBody>
      {/* Back wall */}
      <RigidBody type="fixed" position={[0, 0, -3]}>
        <CuboidCollider args={[10, 10, 0.5]} />
      </RigidBody>
      {/* Front wall */}
      <RigidBody type="fixed" position={[0, 0, 4]}>
        <CuboidCollider args={[10, 10, 0.5]} />
      </RigidBody>
    </>
  );
}

function CameraController({ mouse, scrollProgress }: { mouse: React.MutableRefObject<{ x: number; y: number }>; scrollProgress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const smoothMouse = useRef({ x: 0, y: 0 });
  const smoothScale = useRef(1);

  useFrame(() => {
    const damping = 0.05;
    smoothMouse.current.x += (mouse.current.x - smoothMouse.current.x) * damping;
    smoothMouse.current.y += (mouse.current.y - smoothMouse.current.y) * damping;

    const targetScale = 1 - scrollProgress.current * 0.5;
    smoothScale.current += (targetScale - smoothScale.current) * 0.08;

    camera.position.x = smoothMouse.current.x * 1.5;
    camera.position.y = smoothMouse.current.y * 0.8 + 0.5;
    camera.position.z = 8 / smoothScale.current;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function Scene({ mouse, scrollProgress }: { mouse: React.MutableRefObject<{ x: number; y: number }>; scrollProgress: React.MutableRefObject<number> }) {
  const shapes = useMemo(() => generateShapes(), []);

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 4, -2]} intensity={0.4} color="#4a90d9" />

      <CameraController mouse={mouse} scrollProgress={scrollProgress} />

      <Physics gravity={[0, -9.81, 0]}>
        <Boundaries />
        {shapes.map((config, i) => (
          <MatteShape key={i} config={config} />
        ))}
      </Physics>
    </>
  );
}

export default function Hero3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const scrollProgress = useRef(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      const maxScroll = window.innerHeight;
      scrollProgress.current = Math.min(window.scrollY / maxScroll, 1);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden"
      style={{ transform: 'translate3d(0,0,0)' }}
    >
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isVisible ? 1 : 0 }}
      >
        <Canvas
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          camera={{ position: [0, 0.5, 8], fov: 45 }}
        >
          <Scene mouse={mouse} scrollProgress={scrollProgress} />
        </Canvas>
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="text-center">
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-white mix-blend-difference">
            APAR
          </h1>
          <p className="mt-4 text-lg md:text-xl text-white/70 tracking-widest uppercase">
            Creative Agency
          </p>
        </div>
      </div>
    </section>
  );
}
