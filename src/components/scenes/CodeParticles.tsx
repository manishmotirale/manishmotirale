"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CodeParticlesProps {
  isMobile: boolean;
}

export function CodeParticles({ isMobile }: CodeParticlesProps) {
  const count = isMobile ? 300 : 1500;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const cursorWorld = useMemo(() => new THREE.Vector3(), []);

  // Deterministic pseudo-random particle cloud spanning the 7-station corridor
  const particles = useMemo(() => {
    const data = new Array<{
      x: number;
      y: number;
      z: number;
      scale: number;
      speed: number;
      phase: number;
      isCrimson: boolean;
    }>(count);

    let seed = 902;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      data[i] = {
        x: (rand() - 0.5) * 24,
        y: -1.3 + rand() * 7.2,
        z: 10 - rand() * 128, // spans z = +10 down to -118
        scale: 0.02 + rand() * 0.048,
        speed: 0.25 + rand() * 0.65,
        phase: rand() * Math.PI * 2,
        isCrimson: rand() > 0.58,
      };
    }
    return data;
  }, [count]);

  // Assign per-instance crimson & bone colors once
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const crimson = new THREE.Color("#ef4444");
    const deepCrimson = new THREE.Color("#dc2626");
    const bone = new THREE.Color("#f5f0e6");

    for (let i = 0; i < count; i++) {
      const p = particles[i]!;
      const col = p.isCrimson
        ? i % 3 === 0
          ? crimson
          : deepCrimson
        : bone;
      mesh.setColorAt(i, col);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [count, particles]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.elapsedTime;

    // Project 2D pointer to a plane ~8 units ahead of the camera for cursor repulsion
    cursorWorld
      .set(state.pointer.x * 6.5, state.pointer.y * 3.8, -8.5)
      .applyMatrix4(state.camera.matrixWorld);

    for (let i = 0; i < count; i++) {
      const p = particles[i]!;
      let px = p.x + Math.sin(t * p.speed + p.phase) * 0.28;
      let py = p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.24;
      const pz = p.z;

      // Cursor interaction within 3.8 units
      const dx = px - cursorWorld.x;
      const dy = py - cursorWorld.y;
      const dz = pz - cursorWorld.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      let boost = 1;
      if (distSq < 14.4 && distSq > 0.001) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / 3.8) * 0.85;
        px += (dx / dist) * force;
        py += (dy / dist) * force;
        boost = 1 + force * 0.9;
      }

      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * p.speed + p.phase, t * 0.4 + p.phase, 0);
      dummy.scale.setScalar(p.scale * boost);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial transparent opacity={0.78} toneMapped={false} />
    </instancedMesh>
  );
}
