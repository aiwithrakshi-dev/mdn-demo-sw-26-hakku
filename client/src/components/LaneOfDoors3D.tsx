/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function ArchitecturalDoor({
  position,
  rotationY = 0,
  accent = '#8E2C48',
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
  scale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.14}>
      <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
        {/* Outer stone/paper portal frame */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[1.42, 2.24, 0.16]} />
          <meshStandardMaterial color="#F2EDE4" roughness={0.85} metalness={0.05} />
        </mesh>
        {/* Warm sunlit inner recess */}
        <mesh position={[0, -0.05, 0.04]}>
          <boxGeometry args={[1.08, 1.92, 0.12]} />
          <meshStandardMaterial color="#FBF8F3" roughness={0.9} />
        </mesh>
        {/* Slightly open door leaf in Mulberry / Ochre / Forest */}
        <group position={[-0.5, -0.05, 0.1]} rotation={[0, 0.42, 0]}>
          <mesh position={[0.48, 0, 0]} castShadow>
            <boxGeometry args={[0.96, 1.88, 0.07]} />
            <meshStandardMaterial color={accent} roughness={0.6} metalness={0.08} />
          </mesh>
          {/* Brass handle */}
          <mesh position={[0.82, -0.04, 0.055]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color="#D9A14A" roughness={0.35} metalness={0.6} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function DoorLaneScene() {
  const rigRef = useRef<THREE.Group>(null);
  useFrame(({ pointer, clock }) => {
    if (!rigRef.current) return;
    const t = clock.getElapsedTime();
    rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, pointer.x * 0.14 + Math.sin(t * 0.25) * 0.04, 0.05);
    rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, -pointer.y * 0.06, 0.05);
  });

  return (
    <group ref={rigRef}>
      <ambientLight intensity={0.95} color="#FFF8EE" />
      <directionalLight position={[4, 6, 5]} intensity={1.1} color="#FFF1D6" />
      <directionalLight position={[-4, 3, -2]} intensity={0.45} color="#F08AA6" />

      {/* Three welcoming architectural doorways representing Central, Karnataka, and Family schemes */}
      <ArchitecturalDoor position={[-1.85, 0.08, -0.55]} rotationY={0.28} accent="#1E7A4C" scale={0.86} />
      <ArchitecturalDoor position={[0, 0.0, 0.25]} rotationY={0} accent="#8E2C48" scale={1.06} />
      <ArchitecturalDoor position={[1.85, 0.08, -0.55]} rotationY={-0.28} accent="#B97324" scale={0.86} />

      {/* Soft ground plinth */}
      <mesh position={[0, -1.25, -0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#EAE3D5" roughness={0.95} />
      </mesh>
    </group>
  );
}

function StaticFallbackDoors() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[var(--paper-2)] rounded-2xl border border-[var(--border)] p-8">
      <svg viewBox="0 0 360 220" className="w-full max-w-[340px] h-auto" aria-label="Three welcoming doorways">
        <rect x="24" y="42" width="84" height="142" rx="8" fill="#FBF8F3" stroke="#1E7A4C" strokeWidth="3" />
        <path d="M36 184V56L84 48V184" fill="#1E7A4C" fillOpacity="0.82" />
        <rect x="132" y="20" width="96" height="164" rx="8" fill="#FBF8F3" stroke="#8E2C48" strokeWidth="3.5" />
        <path d="M146 184V36L204 28V184" fill="#8E2C48" />
        <circle cx="192" cy="112" r="4" fill="#FBF8F3" />
        <rect x="252" y="42" width="84" height="142" rx="8" fill="#FBF8F3" stroke="#A16207" strokeWidth="3" />
        <path d="M264 184V56L312 48V184" fill="#B97324" fillOpacity="0.82" />
      </svg>
    </div>
  );
}

export function LaneOfDoors3D() {
  const [webglError, setWebglError] = useState(false);
  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  if (reducedMotion || webglError) {
    return <StaticFallbackDoors />;
  }

  return (
    <div
      className="relative w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--paper-2)] shadow-[var(--shadow-md)]"
      aria-label="Interactive 3D architectural lane of open doorways"
    >
      <Suspense fallback={<StaticFallbackDoors />}>
        <Canvas
          camera={{ position: [0, 0.15, 5.1], fov: 40 }}
          dpr={[1, 1.5]}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => setWebglError(true));
          }}
        >
          <DoorLaneScene />
        </Canvas>
      </Suspense>
      <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-medium text-[var(--ink-2)] bg-[var(--surface)]/85 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[var(--border)]">
        <span>Central · Karnataka · Family Entitlements</span>
        <span className="font-mono text-[var(--primary)]">Official Sources Only</span>
      </div>
    </div>
  );
}
