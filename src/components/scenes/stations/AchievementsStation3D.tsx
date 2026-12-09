"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { ACHIEVEMENTS } from "@/data/portfolio";
import type { SceneTelemetry } from "../sceneTypes";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";

interface AchievementsStation3DProps {
  telemetryRef: React.MutableRefObject<SceneTelemetry>;
  selectedAchievementId: string;
  onSelectAchievement: (id: string) => void;
  isMobile: boolean;
}

export function AchievementsStation3D({
  telemetryRef,
  selectedAchievementId,
  onSelectAchievement,
  isMobile,
}: AchievementsStation3DProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const trophyRefs = useRef<Array<THREE.Group | null>>([]);

  // Semicircular Champions Amphitheater Arc of 8 Levitating Podiums
  const podiumCoords = useMemo(() => {
    const items = ACHIEVEMENTS.slice(0, 8);
    return items.map((_, idx) => {
      const u = idx / (items.length - 1); // 0..1
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.44, Math.PI * 0.44, u);
      const r = 3.75;
      const x = Math.sin(angle) * r;
      const z = -Math.cos(angle) * 1.85;
      const y = 0.25 + (1 - Math.abs(u - 0.5) * 1.4) * 0.55;
      return [x, y, z] as [number, number, number];
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    trophyRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const item = ACHIEVEMENTS[idx];
      const isSelected =
        item && telemetryRef.current.selectedAchievementId === item.id;
      const isHovered = item && hoveredId === item.id;
      const speed = isHovered || isSelected ? 2.0 : 0.55;
      grp.rotation.y += dt * speed;
      grp.position.y = 0.62 + Math.sin(t * 1.7 + idx * 0.85) * 0.06;
    });
  });

  return (
    <group position={[0, 0.2, -90]} scale={isMobile ? 0.66 : 0.95}>
      <pointLight
        position={[0, 3.2, 2.4]}
        intensity={3.0}
        distance={18}
        color="#ef4444"
      />

      {/* Amphitheater Floor Neon Arc */}
      <mesh position={[0, -1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.55, 3.72, 64]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>

      {/* 8 Sculpted Podiums & Bespoke 3D Awards */}
      {ACHIEVEMENTS.slice(0, 8).map((item, idx) => {
        const [px, py, pz] = podiumCoords[idx]!;
        const isSelected = selectedAchievementId === item.id;
        const isHovered = hoveredId === item.id;
        const active = isSelected || isHovered;
        const columnH = Math.abs(py - -2.0);

        return (
          <group
            key={item.id}
            position={[px, py, pz]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(item.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectAchievement(item.id);
            }}
          >
            {/* Machined Hexagonal Obsidian-Chrome Podium Pillar + Front Neon Groove */}
            <mesh position={[0, -columnH / 2, 0]}>
              <cylinderGeometry args={[0.36, 0.44, columnH, 6]} />
              <meshPhysicalMaterial
                color="#13131a"
                emissive={active ? "#7f1d1d" : "#220608"}
                emissiveIntensity={active ? 1.05 : 0.42}
                metalness={0.94}
                roughness={0.16}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, -columnH * 0.44, 0.37]}>
              <boxGeometry args={[0.032, columnH * 0.82, 0.03]} />
              <meshBasicMaterial
                color={active ? "#ffffff" : "#ef4444"}
                transparent
                opacity={active ? 0.95 : 0.6}
                toneMapped={false}
              />
            </mesh>

            {/* Glowing Top Cap Ring */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.26, 0.36, 6]} />
              <meshBasicMaterial
                color={active ? "#ffffff" : "#ef4444"}
                toneMapped={false}
              />
            </mesh>

            {/* Spotlight Cone when Selected/Hovered */}
            {active && (
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.45, 0.25, 1.3, 18, 1, true]} />
                <meshBasicMaterial
                  color="#ef4444"
                  transparent
                  opacity={0.16}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            )}

            {/* Rotating Multi-Part 3D Award Sculpture */}
            <group
              ref={(el) => {
                trophyRefs.current[idx] = el;
              }}
              position={[0, 0.62, 0]}
            >
              {item.kind === "award" && (
                <group scale={active ? 1.25 : 1}>
                  <mesh>
                    <octahedronGeometry args={[0.3, 0]} />
                    <meshPhysicalMaterial
                      color="#ef4444"
                      emissive="#dc2626"
                      emissiveIntensity={active ? 2.0 : 1.1}
                      metalness={0.85}
                      roughness={0.12}
                      clearcoat={1}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh rotation={[Math.PI / 3, 0, 0]}>
                    <torusGeometry args={[0.42, 0.018, 10, 36]} />
                    <meshBasicMaterial color="#f5f0e6" toneMapped={false} />
                  </mesh>
                </group>
              )}

              {item.kind === "ambassador" && (
                <group scale={active ? 1.25 : 1}>
                  <mesh>
                    <dodecahedronGeometry args={[0.27, 0]} />
                    <meshPhysicalMaterial
                      color="#f5f0e6"
                      emissive="#ef4444"
                      emissiveIntensity={active ? 1.8 : 0.85}
                      metalness={0.9}
                      roughness={0.14}
                      clearcoat={1}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
                    <torusGeometry args={[0.4, 0.015, 10, 36]} />
                    <meshBasicMaterial color="#ef4444" toneMapped={false} />
                  </mesh>
                </group>
              )}

              {item.kind === "certification" && (
                <RoundedBox
                  args={[0.46, 0.46, 0.09]}
                  radius={0.05}
                  smoothness={3}
                  scale={active ? 1.22 : 1}
                >
                  <meshPhysicalMaterial
                    color="#16161d"
                    emissive="#dc2626"
                    emissiveIntensity={active ? 1.6 : 0.75}
                    metalness={0.92}
                    roughness={0.15}
                    clearcoat={1}
                  />
                </RoundedBox>
              )}

              {item.kind === "github" && (
                <group scale={active ? 1.25 : 1}>
                  <mesh>
                    <icosahedronGeometry args={[0.28, 0]} />
                    <meshPhysicalMaterial
                      color="#141418"
                      emissive="#ef4444"
                      emissiveIntensity={active ? 1.9 : 0.95}
                      wireframe={!active}
                      metalness={0.85}
                      roughness={0.2}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              )}
            </group>

            <Billboard position={[0, 1.22, 0]}>
              <Text
                font={FONT_URL}
                fontSize={active ? 0.115 : 0.09}
                maxWidth={1.25}
                textAlign="center"
                anchorX="center"
                anchorY="middle"
              >
                {item.highlight.toUpperCase()}
                <meshBasicMaterial
                  color={active ? "#ffffff" : "#fca5a5"}
                  toneMapped={false}
                />
              </Text>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
}
