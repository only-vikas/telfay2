'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HeroSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}

/**
 * Procedural Braun-inspired commercial fleet delivery vehicle:
 * Warm Charcoal #181816 clearcoat shell + Signal Vermilion #D9481E telemetry stripe & beacon.
 */
function FleetVehicle({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const vehicleRef = useRef<THREE.Group>(null);

  const cabinShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-6, 0);
    shape.lineTo(14, 0);
    shape.lineTo(14, 5.2);
    shape.lineTo(8.5, 11.2);
    shape.lineTo(-6, 11.2);
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = useMemo(
    () => ({
      depth: 13.6,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.35,
      bevelThickness: 0.35,
    }),
    []
  );

  useFrame((_, delta) => {
    if (!vehicleRef.current || prefersReducedMotion) return;
    const progress = scrollProgressRef.current;
    // Scroll 0..0.5 rotates vehicle 45 degrees along Y
    const targetRotY = -0.45 + Math.min(1, progress * 2) * 0.85;
    const damp = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    vehicleRef.current.rotation.y +=
      (targetRotY - vehicleRef.current.rotation.y) * damp;
  });

  const wheelOffsets: [number, number, number][] = [
    [-11.5, -2.5, 7.6],
    [-11.5, -2.5, -7.6],
    [9.5, -2.5, 7.6],
    [9.5, -2.5, -7.6],
  ];

  return (
    <group
      ref={vehicleRef}
      position={[4, -2, 0]}
      rotation={[0.06, -0.45, 0]}
    >
      {/* Rear Cargo Box */}
      <mesh position={[-6.5, 4.2, 0]}>
        <boxGeometry args={[21, 13.5, 14.4]} />
        <meshPhysicalMaterial
          color="#181816"
          metalness={0.3}
          roughness={0.65}
          clearcoat={0.4}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Forward Cab Profile */}
      <mesh position={[2, -2.3, -6.8]}>
        <extrudeGeometry args={[cabinShape, extrudeSettings]} />
        <meshPhysicalMaterial
          color="#242421"
          metalness={0.28}
          roughness={0.6}
          clearcoat={0.4}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Recessed Windshield Plane */}
      <mesh position={[13.3, 5.9, 0]} rotation={[0, 0, -0.72]}>
        <boxGeometry args={[0.4, 7.2, 12.2]} />
        <meshStandardMaterial color="#3F3F3A" roughness={0.25} metalness={0.6} />
      </mesh>

      {/* Signal Vermilion Continuous Telemetry Band */}
      <mesh position={[-0.2, -0.2, 0]}>
        <boxGeometry args={[33.6, 1.35, 14.7]} />
        <meshStandardMaterial
          color="#D9481E"
          roughness={0.45}
          metalness={0.35}
          emissive="#D9481E"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Roof Telematics Gateway Node */}
      <mesh position={[-3.5, 11.4, 0]}>
        <boxGeometry args={[3.4, 0.9, 3.4]} />
        <meshStandardMaterial
          color="#D9481E"
          emissive="#D9481E"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Chassis Undercarriage Rail */}
      <mesh position={[-0.5, -2.8, 0]}>
        <boxGeometry args={[33.2, 1.5, 12.6]} />
        <meshStandardMaterial color="#181816" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* Four Wheels with Swiss Hub Caps */}
      {wheelOffsets.map(([x, y, z], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[3.4, 3.4, 2.2, 18]} />
            <meshStandardMaterial color="#181816" roughness={0.85} metalness={0.15} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.6, 1.6, 2.35, 12]} />
            <meshStandardMaterial color="#CFCBC2" roughness={0.5} metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Route network tubes (CatmullRomCurve3) + live telemetry packets sliding along curves.
 */
function RouteNetwork({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const activeTubeMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const routes = useMemo(() => {
    const definitions = [
      {
        active: true,
        points: [
          new THREE.Vector3(-68, -7, 26),
          new THREE.Vector3(-32, -6, 12),
          new THREE.Vector3(4, -5.5, 0),
          new THREE.Vector3(38, -5, -14),
          new THREE.Vector3(72, -7, -28),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-64, -8, -18),
          new THREE.Vector3(-22, -7, -6),
          new THREE.Vector3(18, -6.5, 8),
          new THREE.Vector3(64, -7.5, 22),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-48, -9, 36),
          new THREE.Vector3(-12, -7.5, 18),
          new THREE.Vector3(24, -7, -8),
          new THREE.Vector3(58, -8.5, -32),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-52, -8, -32),
          new THREE.Vector3(-18, -7, -18),
          new THREE.Vector3(16, -6.5, -4),
          new THREE.Vector3(56, -7, 12),
        ],
      },
    ];

    return definitions.map((def) => {
      const curve = new THREE.CatmullRomCurve3(def.points);
      return { ...def, curve };
    });
  }, []);

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const elapsed = clock.getElapsedTime();
    const scrollBoost = Math.min(1, scrollProgressRef.current * 2);

    if (activeTubeMatRef.current) {
      activeTubeMatRef.current.opacity = 0.25 + scrollBoost * 0.22;
    }

    const activeCurve = routes[0].curve;
    [0, 0.33, 0.66].forEach((offset, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const t = (elapsed * 0.14 + offset) % 1;
      const point = activeCurve.getPointAt(t);
      mesh.position.copy(point);
    });
  });

  return (
    <group>
      {routes.map((route, idx) => (
        <mesh key={idx}>
          <tubeGeometry args={[route.curve, 48, route.active ? 0.55 : 0.38, 6, false]} />
          <meshBasicMaterial
            ref={route.active ? activeTubeMatRef : undefined}
            color={route.active ? '#D9481E' : '#8C8980'}
            transparent
            opacity={route.active ? 0.28 : 0.18}
          />
        </mesh>
      ))}

      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[1.05, 8, 8]} />
          <meshBasicMaterial color="#D9481E" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 20x10 (200-point) InstancedMesh telemetry grid with subtle wave breathing & scroll parallax.
 */
function TelemetryGrid({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const cols = 20;
  const rows = 10;
  const count = cols * rows;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const idx = i * rows + j;
        dummy.position.set((i - cols / 2) * 7.2, -9.5, (j - rows / 2) * 7.2);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame(({ clock }) => {
    const mesh = instancedRef.current;
    if (!mesh || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    const progress = scrollProgressRef.current;

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const idx = i * rows + j;
        dummy.position.set(
          (i - cols / 2) * 7.2,
          -9.5 + Math.sin(i * 0.35 + t * 0.65) * 0.35,
          (j - rows / 2) * 7.2
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.position.y = progress * 12;
  });

  return (
    <instancedMesh ref={instancedRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.42, 6, 6]} />
      <meshBasicMaterial color="#181816" transparent opacity={0.18} />
    </instancedMesh>
  );
}

/**
 * Full React Three Fiber hero backdrop scoped strictly behind the workspace panel.
 */
export function HeroScene({
  scrollProgressRef,
  prefersReducedMotion,
}: HeroSceneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [scrollOpacity, setScrollOpacity] = useState(0.22);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.02 }
    );
    observer.observe(el);

    const handleScrollFade = () => {
      const p = scrollProgressRef.current;
      // Fade cleanly to 0 as hero reaches 70% scrolled past
      const nextOpacity = Math.max(0, 0.22 * (1 - p * 1.4));
      setScrollOpacity(nextOpacity);
    };

    window.addEventListener('scroll', handleScrollFade, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollFade);
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden transition-opacity duration-150"
      style={{ opacity: scrollOpacity }}
      aria-hidden="true"
      data-testid="hero-three-canvas"
    >
      <Canvas
        frameloop={isVisible && !prefersReducedMotion ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 22, 118], fov: 38, near: 1, far: 500 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[32, 48, 40]} intensity={1.1} />
        <directionalLight position={[-28, 18, -20]} intensity={0.35} />

        <FleetVehicle
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <RouteNetwork
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <TelemetryGrid
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
      </Canvas>
    </div>
  );
}
