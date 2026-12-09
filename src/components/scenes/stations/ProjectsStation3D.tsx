"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { FEATURED_PROJECTS, type FeaturedProject } from "@/data/portfolio";
import type { SceneTelemetry } from "../sceneTypes";
import {
  createFresnelUniforms,
  createHoloProjectTexture,
  FRESNEL_FRAGMENT_SHADER,
  FRESNEL_VERTEX_SHADER,
} from "../shaders";

const RING_RADIUS = 3.35;

interface ProjectsStation3DProps {
  telemetryRef: React.MutableRefObject<SceneTelemetry>;
  focusedProjectIndex: number | null;
  onSelectProject: (project: FeaturedProject, index: number) => void;
  isMobile: boolean;
}

export function ProjectsStation3D({
  telemetryRef,
  focusedProjectIndex,
  onSelectProject,
  isMobile,
}: ProjectsStation3DProps) {
  const ringGroupRef = useRef<THREE.Group>(null);
  const coreShaderRef = useRef<THREE.ShaderMaterial>(null);
  const cardRefs = useRef<Array<THREE.Group | null>>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const coreUniforms = useMemo(
    () => createFresnelUniforms("#150305", "#ef4444", 1.25, 0.42),
    []
  );

  // Generate crisp 1024x640 holographic CanvasTextures for all 4 3D terminals
  const screenTextures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return FEATURED_PROJECTS.map((proj, idx) =>
      createHoloProjectTexture({
        indexLabel: `0${idx + 1}`,
        badge: proj.badge ?? "SHIPPED",
        title: proj.title,
        subtitle: proj.subtitle,
        pitch: proj.pitch,
        tech: proj.tech,
        accentHex: proj.accentFrom,
      })
    );
  }, []);

  useEffect(() => {
    return () => {
      screenTextures.forEach((tex) => tex.dispose());
    };
  }, [screenTextures]);

  const dragState = useRef({
    dragging: false,
    startX: 0,
    moved: 0,
    velocity: 0.15,
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    dragState.current.dragging = true;
    dragState.current.startX = e.clientX;
    dragState.current.moved = 0;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragState.current.dragging) return;
    e.stopPropagation();
    const dx = e.clientX - dragState.current.startX;
    dragState.current.startX = e.clientX;
    dragState.current.moved += Math.abs(dx);
    const deltaAngle = dx * 0.0075;
    telemetryRef.current.projectRingAngle += deltaAngle;
    dragState.current.velocity = deltaAngle * 14;
  };

  const handlePointerUp = () => {
    dragState.current.dragging = false;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const telemetry = telemetryRef.current;

    if (coreShaderRef.current) {
      coreShaderRef.current.uniforms.uTime!.value = t;
    }

    if (!dragState.current.dragging && telemetry.focusedProjectIndex === null) {
      const baseSpin = hoveredIdx !== null ? 0.02 : 0.14;
      dragState.current.velocity = THREE.MathUtils.damp(
        dragState.current.velocity,
        baseSpin,
        2.5,
        dt
      );
      telemetry.projectRingAngle += dragState.current.velocity * dt;
    }

    if (ringGroupRef.current) {
      ringGroupRef.current.rotation.y = telemetry.projectRingAngle;
    }

    const fIdx = telemetry.focusedProjectIndex;
    if (fIdx !== null && cardRefs.current[fIdx]) {
      const worldVec = new THREE.Vector3();
      cardRefs.current[fIdx]!.getWorldPosition(worldVec);
      telemetry.focusedProjectTarget = [worldVec.x, worldVec.y, worldVec.z];
    } else {
      telemetry.focusedProjectTarget = null;
    }

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const isHov = hoveredIdx === idx;
      const targetScale = isHov ? 1.1 : 1.0;
      card.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        dt * 8
      );
      card.position.y =
        Math.sin(t * 1.4 + idx * 1.55) * 0.09 + (isHov ? 0.16 : 0);
    });
  });

  return (
    <group
      position={[0, 1.15, -54]}
      scale={isMobile ? 0.72 : 1}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <pointLight
        position={[0, 1.4, 0]}
        intensity={3.4}
        distance={16}
        color="#ef4444"
      />

      {/* Invisible drag cylinder so user can spin the 3D turntable smoothly */}
      <mesh visible={false}>
        <cylinderGeometry args={[4.6, 4.6, 3.8, 24]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Central Translucent Fresnel Energy Conduit & Brushed-Chrome Spine */}
      <mesh>
        <cylinderGeometry args={[0.22, 0.34, 2.7, 32, 1, true]} />
        <shaderMaterial
          ref={coreShaderRef}
          vertexShader={FRESNEL_VERTEX_SHADER}
          fragmentShader={FRESNEL_FRAGMENT_SHADER}
          uniforms={coreUniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.04, 0.08, 2.8, 8]} />
        <meshPhysicalMaterial
          color="#18181f"
          emissive="#991b1b"
          emissiveIntensity={0.7}
          metalness={0.95}
          roughness={0.15}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
        <torusGeometry args={[RING_RADIUS, 0.045, 16, 96]} />
        <meshPhysicalMaterial
          color="#16161c"
          metalness={0.95}
          roughness={0.15}
          clearcoat={1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.21, 0]}>
        <torusGeometry args={[RING_RADIUS, 0.015, 12, 96]} />
        <meshBasicMaterial color="#ef4444" toneMapped={false} />
      </mesh>

      {/* ====================================================================
          4 ROTATING 3D HOLOGRAPHIC DISPLAY TERMINALS
      ==================================================================== */}
      <group ref={ringGroupRef}>
        {FEATURED_PROJECTS.map((project, idx) => {
          const theta = (idx / FEATURED_PROJECTS.length) * Math.PI * 2;
          const x = Math.sin(theta) * RING_RADIUS;
          const z = Math.cos(theta) * RING_RADIUS;
          const isHovered = hoveredIdx === idx;
          const isFocused = focusedProjectIndex === idx;
          const active = isHovered || isFocused;
          const screenTex = screenTextures[idx];

          return (
            <group
              key={project.slug}
              position={[x, 0, z]}
              rotation={[0, theta, 0]}
            >
              <group
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredIdx(idx);
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  setHoveredIdx(null);
                  document.body.style.cursor = "auto";
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragState.current.moved > 10) return;
                  onSelectProject(project, idx);
                }}
              >
                {/* Beveled Brushed-Chrome Display Chassis */}
                <RoundedBox
                  args={[2.72, 1.74, 0.12]}
                  radius={0.08}
                  smoothness={4}
                >
                  <meshPhysicalMaterial
                    color="#0c0c10"
                    emissive={active ? "#5c0f12" : "#180507"}
                    emissiveIntensity={active ? 0.9 : 0.35}
                    metalness={0.94}
                    roughness={0.16}
                    clearcoat={1}
                  />
                </RoundedBox>

                {/* Left & Right Glowing Crimson Radiator Fins */}
                <mesh position={[-1.4, 0, 0]}>
                  <boxGeometry args={[0.035, 1.42, 0.15]} />
                  <meshBasicMaterial
                    color={active ? "#ffffff" : "#ef4444"}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[1.4, 0, 0]}>
                  <boxGeometry args={[0.035, 1.42, 0.15]} />
                  <meshBasicMaterial
                    color={active ? "#ffffff" : "#ef4444"}
                    toneMapped={false}
                  />
                </mesh>

                {/* Front High-DPI Holographic Screen */}
                {screenTex && (
                  <mesh position={[0, 0, 0.066]}>
                    <planeGeometry args={[2.56, 1.6]} />
                    <meshBasicMaterial map={screenTex} toneMapped={false} />
                  </mesh>
                )}

                {/* Back Engraved Plate so rear of turntable also looks machined */}
                <mesh position={[0, 0, -0.066]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[2.4, 1.45]} />
                  <meshStandardMaterial
                    color="#09090c"
                    emissive="#7f1d1d"
                    emissiveIntensity={0.35}
                    metalness={0.9}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}
