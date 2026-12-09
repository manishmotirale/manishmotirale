"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";
import { JOURNEY_MILESTONES } from "@/data/portfolio";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";

interface JourneyStation3DProps {
  selectedMilestoneId: string;
  onSelectMilestone: (id: string) => void;
  isMobile: boolean;
}

export function JourneyStation3D({
  selectedMilestoneId,
  onSelectMilestone,
  isMobile,
}: JourneyStation3DProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const photonARef = useRef<THREE.Mesh>(null);
  const photonBRef = useRef<THREE.Mesh>(null);

  // Sweeping 3D Hyper-Rail Bridge across Station 3 (z = -36)
  const { curve, plasmaTube, chromeSpine, nodePositions } = useMemo(() => {
    const pts = JOURNEY_MILESTONES.map((_, idx) => {
      const u = idx / (JOURNEY_MILESTONES.length - 1);
      const x = -3.4 + u * 6.8;
      const y = 0.35 + Math.sin(u * Math.PI) * 1.55 + Math.cos(idx * 1.4) * 0.22;
      const z = 2.8 - u * 6.4;
      return new THREE.Vector3(x, y, z);
    });

    const c = new THREE.CatmullRomCurve3(pts);
    const plasma = new THREE.TubeGeometry(c, 96, 0.055, 16, false);

    // Offset parallel brushed-chrome support rail
    const spinePts = pts.map((p) => new THREE.Vector3(p.x, p.y - 0.18, p.z));
    const spineCurve = new THREE.CatmullRomCurve3(spinePts);
    const spine = new THREE.TubeGeometry(spineCurve, 96, 0.04, 12, false);

    return {
      curve: c,
      plasmaTube: plasma,
      chromeSpine: spine,
      nodePositions: pts,
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (photonARef.current) {
      photonARef.current.position.copy(curve.getPointAt((t * 0.22) % 1));
    }
    if (photonBRef.current) {
      photonBRef.current.position.copy(curve.getPointAt((t * 0.22 + 0.5) % 1));
    }
  });

  return (
    <group position={[0, 0.1, -36]} scale={isMobile ? 0.68 : 0.96}>
      <pointLight
        position={[0, 2.8, 1.5]}
        intensity={2.6}
        distance={16}
        color="#ef4444"
      />

      {/* Upper Crimson Plasma Hyper-Rail */}
      <mesh geometry={plasmaTube}>
        <meshStandardMaterial
          color="#dc2626"
          emissive="#ef4444"
          emissiveIntensity={1.45}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Lower Brushed-Chrome Structural Spine */}
      <mesh geometry={chromeSpine}>
        <meshPhysicalMaterial
          color="#18181f"
          metalness={0.95}
          roughness={0.16}
          clearcoat={1}
        />
      </mesh>

      {/* Dual Traveling Energy Photons */}
      <mesh ref={photonARef}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh ref={photonBRef}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color="#ef4444" toneMapped={false} />
      </mesh>

      {/* 7 Interactive Machined Chronology Pylons */}
      {JOURNEY_MILESTONES.map((milestone, idx) => {
        const pos = nodePositions[idx]!;
        const isSelected = selectedMilestoneId === milestone.id;
        const isHovered = hoveredId === milestone.id;
        const active = isSelected || isHovered;
        const pillarHeight = Math.abs(pos.y - -1.9);

        return (
          <group
            key={milestone.id}
            position={[pos.x, pos.y, pos.z]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(milestone.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectMilestone(milestone.id);
            }}
          >
            {/* Machined Pylon Column down to the Mirror Floor */}
            <mesh position={[0, -pillarHeight / 2, 0]}>
              <cylinderGeometry
                args={[active ? 0.045 : 0.025, 0.06, pillarHeight, 12]}
              />
              <meshPhysicalMaterial
                color="#141418"
                emissive={active ? "#dc2626" : "#3a080a"}
                emissiveIntensity={active ? 1.1 : 0.35}
                metalness={0.92}
                roughness={0.2}
              />
            </mesh>

            {/* Floor Base Ring */}
            <mesh
              position={[0, -pillarHeight + 0.02, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.18, 0.26, 24]} />
              <meshBasicMaterial
                color={active ? "#ef4444" : "#7f1d1d"}
                toneMapped={false}
              />
            </mesh>

            {/* Milestone Beacon Crystal */}
            <mesh scale={active ? 1.45 : 1}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshPhysicalMaterial
                color={active ? "#ef4444" : "#18181c"}
                emissive={active ? "#ef4444" : "#991b1b"}
                emissiveIntensity={active ? 2.1 : 0.85}
                metalness={0.85}
                roughness={0.14}
                clearcoat={1}
                toneMapped={false}
              />
            </mesh>

            {/* Double Gyro Halo */}
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={active ? 1.35 : 1}>
              <torusGeometry args={[0.42, 0.016, 10, 36]} />
              <meshBasicMaterial
                color={active ? "#ffffff" : "#ef4444"}
                toneMapped={false}
              />
            </mesh>

            {/* Always-Facing 3D Milestone Tag */}
            <Billboard position={[0, 0.64, 0]}>
              <Text
                font={FONT_URL}
                fontSize={active ? 0.165 : 0.13}
                anchorX="center"
                anchorY="middle"
              >
                {`0${idx + 1} · ${milestone.badge.toUpperCase()}`}
                <meshBasicMaterial
                  color={active ? "#ffffff" : "#fca5a5"}
                  toneMapped={false}
                />
              </Text>
              <Text
                font={FONT_URL}
                fontSize={0.09}
                anchorX="center"
                anchorY="middle"
                position={[0, -0.18, 0]}
              >
                {milestone.period}
                <meshBasicMaterial color="#a3a3a3" />
              </Text>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
}
