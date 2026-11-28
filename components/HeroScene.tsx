'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface HeroSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}

/**
 * Scroll-scrubbed 3-stage camera rig (front-quarter -> telemetry sweep -> overhead route view)
 * combined with damped pointer-tracking camera tilt like a physical Braun desktop instrument.
 */
function CameraRig({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const targetPos = useMemo(() => new THREE.Vector3(16, 15, 58), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(1, 0.5, 0), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(1, 0.5, 0), []);

  // Keyframes for 3 scroll stages: 0 (front-quarter), 0.5 (elevated profile), 1 (overhead route map)
  const stage1Pos = useMemo(() => new THREE.Vector3(16, 15, 58), []);
  const stage2Pos = useMemo(() => new THREE.Vector3(2, 34, 52), []);
  const stage3Pos = useMemo(() => new THREE.Vector3(0, 68, 22), []);

  const stage1Look = useMemo(() => new THREE.Vector3(1, 0.5, 0), []);
  const stage2Look = useMemo(() => new THREE.Vector3(0, -1, 0), []);
  const stage3Look = useMemo(() => new THREE.Vector3(0, -4.5, 0), []);

  useFrame((state, delta) => {
    const { camera, pointer } = state;
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    if (progress <= 0.5) {
      const t = progress * 2;
      targetPos.lerpVectors(stage1Pos, stage2Pos, t);
      targetLookAt.lerpVectors(stage1Look, stage2Look, t);
    } else {
      const t = (progress - 0.5) * 2;
      targetPos.lerpVectors(stage2Pos, stage3Pos, t);
      targetLookAt.lerpVectors(stage2Look, stage3Look, t);
    }

    if (!prefersReducedMotion) {
      targetPos.x += pointer.x * 6;
      targetPos.y += pointer.y * 4;
    }

    const damp = 1 - Math.exp(-6 * Math.min(delta, 0.05));
    if (prefersReducedMotion) {
      camera.position.copy(stage1Pos);
      currentLookAt.copy(stage1Look);
    } else {
      camera.position.lerp(targetPos, damp);
      currentLookAt.lerp(targetLookAt, damp);
    }

    camera.lookAt(currentLookAt);
  });

  return null;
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
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // 3-stage vehicle yaw & pitch sweep matching camera trajectory
    let targetRotY = -0.58;
    let targetRotX = 0.03;
    if (progress <= 0.5) {
      const t = progress * 2;
      targetRotY = THREE.MathUtils.lerp(-0.58, 0.12, t);
      targetRotX = THREE.MathUtils.lerp(0.03, 0.0, t);
    } else {
      const t = (progress - 0.5) * 2;
      targetRotY = THREE.MathUtils.lerp(0.12, 0.72, t);
      targetRotX = THREE.MathUtils.lerp(0.0, -0.04, t);
    }

    const damp = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    vehicleRef.current.rotation.y += (targetRotY - vehicleRef.current.rotation.y) * damp;
    vehicleRef.current.rotation.x += (targetRotX - vehicleRef.current.rotation.x) * damp;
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
      position={[0, -1.5, 0]}
      rotation={[0.03, -0.58, 0]}
    >
      {/* Rear Cargo Box with Clearcoat Reflections */}
      <mesh position={[-6.5, 4.2, 0]}>
        <boxGeometry args={[21, 13.5, 14.4]} />
        <meshPhysicalMaterial
          color="#181816"
          metalness={0.38}
          roughness={0.28}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Architectural Roof Trim Ribs */}
      <mesh position={[-6.5, 11.1, 4.6]}>
        <boxGeometry args={[19.2, 0.4, 0.8]} />
        <meshStandardMaterial color="#353531" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-6.5, 11.1, -4.6]}>
        <boxGeometry args={[19.2, 0.4, 0.8]} />
        <meshStandardMaterial color="#353531" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Forward Cab Profile */}
      <mesh position={[2, -2.3, -6.8]}>
        <extrudeGeometry args={[cabinShape, extrudeSettings]} />
        <meshPhysicalMaterial
          color="#1D1D1A"
          metalness={0.35}
          roughness={0.26}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Recessed High-Gloss Windshield Plane */}
      <mesh position={[13.3, 5.9, 0]} rotation={[0, 0, -0.72]}>
        <boxGeometry args={[0.4, 7.2, 12.2]} />
        <meshPhysicalMaterial
          color="#2B2D30"
          roughness={0.1}
          metalness={0.75}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Front LED Headlights */}
      <mesh position={[16.25, 0.9, 4.8]}>
        <boxGeometry args={[0.35, 1.0, 2.2]} />
        <meshStandardMaterial color="#FAF9F6" emissive="#FAF9F6" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[16.25, 0.9, -4.8]}>
        <boxGeometry args={[0.35, 1.0, 2.2]} />
        <meshStandardMaterial color="#FAF9F6" emissive="#FAF9F6" emissiveIntensity={0.9} />
      </mesh>

      {/* Signal Vermilion Continuous Telemetry Band */}
      <mesh position={[-0.2, -0.2, 0]}>
        <boxGeometry args={[33.6, 1.35, 14.7]} />
        <meshStandardMaterial
          color="#D9481E"
          roughness={0.35}
          metalness={0.3}
          emissive="#D9481E"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Roof Telematics Gateway Node */}
      <mesh position={[-3.5, 11.4, 0]}>
        <boxGeometry args={[3.4, 0.9, 3.4]} />
        <meshStandardMaterial
          color="#D9481E"
          emissive="#D9481E"
          emissiveIntensity={0.55}
        />
      </mesh>

      {/* Chassis Undercarriage Rail */}
      <mesh position={[-0.5, -2.8, 0]}>
        <boxGeometry args={[33.2, 1.5, 12.6]} />
        <meshStandardMaterial color="#181816" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Four Wheels with Brushed Swiss Hub Caps */}
      {wheelOffsets.map(([x, y, z], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[3.4, 3.4, 2.2, 20]} />
            <meshStandardMaterial color="#181816" roughness={0.85} metalness={0.15} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.65, 1.65, 2.38, 16]} />
            <meshStandardMaterial color="#CFCBC2" roughness={0.32} metalness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Route network tubes (CatmullRomCurve3) + glowing Vermilion telemetry packets sliding along curves.
 */
function RouteNetwork({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const activeTubeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const routes = useMemo(() => {
    const definitions = [
      {
        active: true,
        points: [
          new THREE.Vector3(-68, -6.5, 26),
          new THREE.Vector3(-32, -5.8, 12),
          new THREE.Vector3(0, -5.2, 0),
          new THREE.Vector3(36, -5.2, -14),
          new THREE.Vector3(72, -6.5, -28),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-64, -7.5, -18),
          new THREE.Vector3(-22, -6.8, -6),
          new THREE.Vector3(18, -6.2, 8),
          new THREE.Vector3(64, -7.2, 22),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-48, -8.5, 36),
          new THREE.Vector3(-12, -7.2, 18),
          new THREE.Vector3(24, -6.8, -8),
          new THREE.Vector3(58, -8, -32),
        ],
      },
      {
        active: false,
        points: [
          new THREE.Vector3(-52, -7.5, -32),
          new THREE.Vector3(-18, -6.8, -18),
          new THREE.Vector3(16, -6.2, -4),
          new THREE.Vector3(56, -6.8, 12),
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
    const scrollBoost = Math.min(1, scrollProgressRef.current * 1.5);

    if (activeTubeMatRef.current) {
      activeTubeMatRef.current.opacity = 0.72 + scrollBoost * 0.24;
      activeTubeMatRef.current.emissiveIntensity = 0.35 + scrollBoost * 0.35;
    }

    const activeCurve = routes[0].curve;
    [0, 0.33, 0.66].forEach((offset, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const t = (elapsed * 0.16 + offset) % 1;
      const point = activeCurve.getPointAt(t);
      mesh.position.copy(point);
    });
  });

  return (
    <group>
      {routes.map((route, idx) => (
        <mesh key={idx}>
          <tubeGeometry args={[route.curve, 56, route.active ? 0.65 : 0.38, 8, false]} />
          {route.active ? (
            <meshStandardMaterial
              ref={activeTubeMatRef}
              color="#D9481E"
              emissive="#D9481E"
              emissiveIntensity={0.4}
              transparent
              opacity={0.78}
            />
          ) : (
            <meshBasicMaterial color="#6E6B63" transparent opacity={0.32} />
          )}
        </mesh>
      ))}

      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[1.15, 10, 10]} />
          <meshBasicMaterial color="#D9481E" />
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
        dummy.position.set((i - cols / 2) * 7.2, -9.2, (j - rows / 2) * 7.2);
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
          -9.2 + Math.sin(i * 0.35 + t * 0.65) * 0.35,
          (j - rows / 2) * 7.2
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.position.y = progress * 4;
  });

  return (
    <instancedMesh ref={instancedRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.42, 6, 6]} />
      <meshBasicMaterial color="#181816" transparent opacity={0.22} />
    </instancedMesh>
  );
}

/**
 * Full React Three Fiber hero stage rendered inside the dedicated 3D Telemetry Stage container.
 */
export function HeroScene({
  scrollProgressRef,
  prefersReducedMotion,
}: HeroSceneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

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

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 w-full h-full z-0 overflow-hidden"
      aria-hidden="true"
      data-testid="hero-three-canvas"
    >
      <Canvas
        frameloop={isVisible && !prefersReducedMotion ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [16, 15, 58], fov: 36, near: 1, far: 500 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[32, 48, 40]} intensity={1.15} />
        <directionalLight position={[-28, 18, -20]} intensity={0.4} />

        {/* Architectural studio Lightformers (zero external network fetches) */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#FFFFFF"
            position={[0, 14, 10]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[36, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#FAF9F6"
            position={[-22, 8, 12]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[18, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#F5C7B8"
            position={[20, 6, -12]}
            rotation={[0, -Math.PI / 2.5, 0]}
            scale={[20, 4, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#D9481E"
            position={[0, 12, -16]}
            rotation={[Math.PI / 4, 0, 0]}
            scale={[10, 10, 1]}
          />
        </Environment>

        <CameraRig
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />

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
