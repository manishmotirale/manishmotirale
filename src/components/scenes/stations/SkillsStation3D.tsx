"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Line, Text } from "@react-three/drei";
import * as THREE from "three";
import { SKILL_GROUPS } from "@/data/portfolio";
import type { HoveredSkillInfo } from "../sceneTypes";
import {
  createFresnelUniforms,
  FRESNEL_FRAGMENT_SHADER,
  FRESNEL_VERTEX_SHADER,
} from "../shaders";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";
const SPHERE_RADIUS = 2.55;

interface SkillNodeData {
  id: string;
  name: string;
  category: string;
  shortLabel: string;
  color: string;
  position: [number, number, number];
}

interface SkillsStation3DProps {
  activeSkillCategory: string | null;
  onHoverSkill: (skill: HoveredSkillInfo | null) => void;
  isMobile: boolean;
}

export function SkillsStation3D({
  activeSkillCategory,
  onHoverSkill,
  isMobile,
}: SkillsStation3DProps) {
  const sphereGroupRef = useRef<THREE.Group>(null);
  const coreShaderRef = useRef<THREE.ShaderMaterial>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const coreUniforms = useMemo(
    () => createFresnelUniforms("#160306", "#ef4444", 1.8, 0.92),
    []
  );

  // Distribute all 28 skills on a 3D Fibonacci constellation sphere
  const nodes = useMemo<SkillNodeData[]>(() => {
    const flat: Array<{
      name: string;
      category: string;
      shortLabel: string;
      color: string;
    }> = [];
    for (const group of SKILL_GROUPS) {
      for (const item of group.items) {
        flat.push({
          name: item,
          category: group.category,
          shortLabel: group.shortLabel,
          color: group.orbitColor,
        });
      }
    }

    const total = flat.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    return flat.map((item, i) => {
      const y = 1 - (i / Math.max(1, total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r * SPHERE_RADIUS;
      const z = Math.sin(theta) * r * SPHERE_RADIUS;
      return {
        id: `${item.category}-${item.name}`,
        name: item.name,
        category: item.category,
        shortLabel: item.shortLabel,
        color: item.color,
        position: [x, y * SPHERE_RADIUS, z],
      };
    });
  }, []);

  const drag = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    velX: 0.04,
    velY: 0.2,
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    drag.current.active = true;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active || !sphereGroupRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;

    sphereGroupRef.current.rotation.y += dx * 0.008;
    sphereGroupRef.current.rotation.x = THREE.MathUtils.clamp(
      sphereGroupRef.current.rotation.x + dy * 0.008,
      -1.15,
      1.15
    );
    drag.current.velY = dx * 0.12;
    drag.current.velX = dy * 0.08;
  };

  const handlePointerUp = () => {
    drag.current.active = false;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (coreShaderRef.current) {
      coreShaderRef.current.uniforms.uTime!.value = state.clock.elapsedTime;
    }
    if (!sphereGroupRef.current) return;

    if (!drag.current.active) {
      const targetVelY = hoveredNodeId ? 0.03 : 0.2;
      drag.current.velY = THREE.MathUtils.damp(
        drag.current.velY,
        targetVelY,
        2.4,
        dt
      );
      drag.current.velX = THREE.MathUtils.damp(drag.current.velX, 0, 3.0, dt);

      sphereGroupRef.current.rotation.y += drag.current.velY * dt;
      sphereGroupRef.current.rotation.x = THREE.MathUtils.clamp(
        sphereGroupRef.current.rotation.x + drag.current.velX * dt,
        -0.95,
        0.95
      );
    }
  });

  return (
    <group
      position={[isMobile ? 0 : 0.45, 1.25, -72]}
      scale={isMobile ? 0.74 : 1}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <pointLight
        position={[0, 0.8, 1.8]}
        intensity={3.0}
        distance={16}
        color="#ef4444"
      />

      {/* Invisible 360-degree drag sphere */}
      <mesh
        onPointerOver={() => {
          document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[SPHERE_RADIUS + 0.65, 18, 18]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={sphereGroupRef}>
        {/* Central Fresnel Plasma Reactor Core */}
        <mesh>
          <sphereGeometry args={[0.72, 36, 36]} />
          <shaderMaterial
            ref={coreShaderRef}
            vertexShader={FRESNEL_VERTEX_SHADER}
            fragmentShader={FRESNEL_FRAGMENT_SHADER}
            uniforms={coreUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshPhysicalMaterial
            color="#121216"
            emissive="#991b1b"
            emissiveIntensity={0.8}
            metalness={0.95}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>

        {/* 6 Tilted Atomic Orbital Rings (one per Skill Category) */}
        {SKILL_GROUPS.map((group, idx) => {
          const isCatActive =
            !activeSkillCategory || activeSkillCategory === group.category;
          return (
            <mesh
              key={group.category}
              rotation={[
                (idx * Math.PI) / 6 + 0.35,
                (idx * Math.PI) / 5,
                idx * 0.4,
              ]}
            >
              <torusGeometry args={[SPHERE_RADIUS * 0.96, 0.012, 10, 84]} />
              <meshBasicMaterial
                color={group.orbitColor}
                transparent
                opacity={isCatActive ? 0.38 : 0.08}
                toneMapped={false}
              />
            </mesh>
          );
        })}

        {/* 28 Interactive 3D Tech Nodes + Neural Spoke Tethers */}
        {nodes.map((node) => {
          const isHovered = hoveredNodeId === node.id;
          const matchesFilter =
            !activeSkillCategory || activeSkillCategory === node.category;

          return (
            <group key={node.id}>
              {/* Radial Neural Spoke from Core to Tech Node */}
              <Line
                points={[[0, 0, 0], node.position]}
                color={isHovered ? "#ffffff" : node.color}
                lineWidth={isHovered ? 1.8 : 0.75}
                transparent
                opacity={isHovered ? 0.85 : matchesFilter ? 0.22 : 0.05}
              />

              <group position={node.position}>
                <mesh
                  scale={isHovered ? 1.65 : matchesFilter ? 1.08 : 0.65}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredNodeId(node.id);
                    onHoverSkill({
                      name: node.name,
                      category: node.category,
                      color: node.color,
                    });
                    document.body.style.cursor = "pointer";
                  }}
                  onPointerOut={() => {
                    setHoveredNodeId(null);
                    onHoverSkill(null);
                    document.body.style.cursor = "grab";
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredNodeId(node.id);
                    onHoverSkill({
                      name: node.name,
                      category: node.category,
                      color: node.color,
                    });
                  }}
                >
                  <dodecahedronGeometry args={[0.15, 0]} />
                  <meshPhysicalMaterial
                    color={matchesFilter ? node.color : "#222228"}
                    emissive={matchesFilter ? node.color : "#111114"}
                    emissiveIntensity={
                      isHovered ? 2.2 : matchesFilter ? 0.95 : 0.12
                    }
                    metalness={0.8}
                    roughness={0.18}
                    clearcoat={1}
                    toneMapped={false}
                  />
                </mesh>

                <Billboard position={[0, 0.27, 0]}>
                  <Text
                    font={FONT_URL}
                    fontSize={isHovered ? 0.155 : 0.102}
                    anchorX="center"
                    anchorY="middle"
                  >
                    {node.name}
                    <meshBasicMaterial
                      color={
                        isHovered
                          ? "#ffffff"
                          : matchesFilter
                            ? "#f5f0e6"
                            : "#52525b"
                      }
                      transparent
                      opacity={isHovered ? 1 : matchesFilter ? 0.92 : 0.28}
                      toneMapped={false}
                    />
                  </Text>
                </Billboard>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}
