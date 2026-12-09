"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { STAT_ORBS } from "@/data/portfolio";
import {
  createFresnelUniforms,
  FRESNEL_FRAGMENT_SHADER,
  FRESNEL_VERTEX_SHADER,
} from "../shaders";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";

interface AboutStation3DProps {
  portraitPath: string;
  selectedStatIdx: number;
  onSelectStatOrb: (index: number) => void;
  isMobile: boolean;
}

export function AboutStation3D({
  portraitPath,
  selectedStatIdx,
  onSelectStatOrb,
  isMobile,
}: AboutStation3DProps) {
  const portraitTexture = useTexture(portraitPath);
  const monolithRef = useRef<THREE.Group>(null);
  const scanBeamRef = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const holoShaderRef = useRef<THREE.ShaderMaterial>(null);
  const [hoveredOrb, setHoveredOrb] = useState<number | null>(null);

  const holoUniforms = useMemo(
    () => createFresnelUniforms("#09090d", "#ef4444", 1.25, 0.42),
    []
  );

  // Semicircular crown arc of 5 floating 3D stat orbs framing OUTSIDE the 3D Portrait Monolith
  const orbCoords = useMemo(() => {
    return STAT_ORBS.map((_, idx) => {
      const t = idx / (STAT_ORBS.length - 1); // 0..1
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.46, Math.PI * 0.46, t);
      return [
        Math.sin(angle) * 2.95,
        0.55 + Math.cos(angle) * 2.35,
        -0.15 + Math.abs(Math.sin(angle)) * 0.35,
      ] as [number, number, number];
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (holoShaderRef.current) {
      holoShaderRef.current.uniforms.uTime!.value = t;
    }

    if (monolithRef.current) {
      const targetRotY = -0.14 + state.pointer.x * 0.24;
      const targetRotX = -state.pointer.y * 0.14;
      monolithRef.current.rotation.y = THREE.MathUtils.damp(
        monolithRef.current.rotation.y,
        targetRotY,
        5,
        dt
      );
      monolithRef.current.rotation.x = THREE.MathUtils.damp(
        monolithRef.current.rotation.x,
        targetRotX,
        5,
        dt
      );
      monolithRef.current.position.y = 1.18 + Math.sin(t * 1.3) * 0.07;
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.position.y = Math.sin(t * 1.9) * 1.18;
    }
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z = t * 0.32;
    }
  });

  const stageX = isMobile ? 0 : 1.35;

  return (
    <group position={[stageX, 0, -18]} scale={isMobile ? 0.76 : 1}>
      <pointLight
        position={[0, 2.2, 2.6]}
        intensity={2.8}
        distance={14}
        color="#ef4444"
      />

      {/* Floor Hologram Projector Emitter Base */}
      <group position={[0, -1.72, 0]}>
        <mesh>
          <cylinderGeometry args={[1.55, 1.9, 0.22, 48]} />
          <meshPhysicalMaterial
            color="#101014"
            metalness={0.95}
            roughness={0.18}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.25, 1.48, 64]} />
          <meshBasicMaterial color="#ef4444" toneMapped={false} />
        </mesh>
      </group>

      {/* ====================================================================
          3D FLOATING PORTRAIT HOLO-MONOLITH (Real Cropped Portrait in 3D!)
      ==================================================================== */}
      <group ref={monolithRef} position={[0, 1.18, 0]}>
        {/* Rear Rotating Telemetry Halo */}
        <mesh ref={orbitRingRef} position={[0, 0, -0.18]}>
          <torusGeometry args={[1.78, 0.016, 12, 72]} />
          <meshBasicMaterial
            color="#dc2626"
            transparent
            opacity={0.65}
            toneMapped={false}
          />
        </mesh>

        {/* Machined Beveled Chrome-Obsidian Chassis */}
        <RoundedBox args={[2.16, 2.72, 0.14]} radius={0.09} smoothness={4}>
          <meshPhysicalMaterial
            color="#0b0b0f"
            metalness={0.94}
            roughness={0.15}
            clearcoat={1}
          />
        </RoundedBox>

        {/* Real 4:5 Portrait Plane (already cropped cleanly above lanyard/ID card) */}
        <mesh position={[0, 0.06, 0.076]}>
          <planeGeometry args={[1.92, 2.4]} />
          <meshStandardMaterial
            map={portraitTexture}
            roughness={0.35}
            metalness={0.1}
          />
        </mesh>

        {/* Fresnel Holographic Rim & Scanline Glass Cover */}
        <mesh position={[0, 0.06, 0.082]}>
          <planeGeometry args={[1.94, 2.42]} />
          <shaderMaterial
            ref={holoShaderRef}
            vertexShader={FRESNEL_VERTEX_SHADER}
            fragmentShader={FRESNEL_FRAGMENT_SHADER}
            uniforms={holoUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Moving Crimson Laser Scanner Bar */}
        <mesh ref={scanBeamRef} position={[0, 0, 0.095]}>
          <boxGeometry args={[1.96, 0.024, 0.02]} />
          <meshBasicMaterial color="#ef4444" toneMapped={false} />
        </mesh>

        {/* Bottom 3D Engraved Nameplate */}
        <Text
          font={FONT_URL}
          fontSize={0.115}
          letterSpacing={0.18}
          anchorX="center"
          anchorY="middle"
          position={[0, -1.23, 0.085]}
        >
          MANISH A. MOTIRALE // SPPU
          <meshBasicMaterial color="#f5f0e6" />
        </Text>
      </group>

      {/* ====================================================================
          5 FLOATING 3D STAT ORBS IN SEMICIRCULAR CONSTELLATION ARC
      ==================================================================== */}
      {STAT_ORBS.map((stat, idx) => {
        const [ox, oy, oz] = orbCoords[idx]!;
        const isSelected = selectedStatIdx === idx;
        const isHovered = hoveredOrb === idx;
        const active = isSelected || isHovered;

        return (
          <group
            key={stat.label}
            position={[ox, oy, oz]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredOrb(idx);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredOrb(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStatOrb(idx);
            }}
          >
            {/* Faceted Chrome-Crimson Stat Capsule */}
            <mesh scale={active ? 1.28 : 1}>
              <icosahedronGeometry args={[0.3, 1]} />
              <meshPhysicalMaterial
                color={active ? "#ef4444" : "#15151a"}
                emissive={active ? "#ef4444" : "#7f1d1d"}
                emissiveIntensity={active ? 1.6 : 0.65}
                metalness={0.9}
                roughness={0.15}
                clearcoat={1}
                toneMapped={false}
              />
            </mesh>

            {/* Equatorial Halo */}
            <mesh rotation={[Math.PI / 2.4, 0.2, 0]} scale={active ? 1.25 : 1}>
              <torusGeometry args={[0.44, 0.014, 10, 40]} />
              <meshBasicMaterial
                color={active ? "#f5f0e6" : "#ef4444"}
                toneMapped={false}
              />
            </mesh>

            {/* Big 3D Stat Number */}
            <Text
              font={FONT_URL}
              fontSize={0.22}
              anchorX="center"
              anchorY="middle"
              position={[0, 0.62, 0]}
            >
              {stat.value}
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </Text>
            <Text
              font={FONT_URL}
              fontSize={0.09}
              letterSpacing={0.1}
              anchorX="center"
              anchorY="middle"
              position={[0, 0.4, 0]}
            >
              {stat.label.toUpperCase()}
              <meshBasicMaterial
                color={active ? "#fca5a5" : "#a3a3a3"}
                toneMapped={false}
              />
            </Text>
          </group>
        );
      })}
    </group>
  );
}
