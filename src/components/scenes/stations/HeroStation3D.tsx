"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Sparkles, Text } from "@react-three/drei";
import * as THREE from "three";
import { PROFILE } from "@/data/portfolio";
import {
  createFresnelUniforms,
  FRESNEL_FRAGMENT_SHADER,
  FRESNEL_VERTEX_SHADER,
} from "../shaders";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";

interface HeroStation3DProps {
  isMobile: boolean;
}

export function HeroStation3D({ isMobile }: HeroStation3DProps) {
  const reactorRef = useRef<THREE.Group>(null);
  const gimbalARef = useRef<THREE.Group>(null);
  const gimbalBRef = useRef<THREE.Group>(null);
  const gimbalCRef = useRef<THREE.Group>(null);
  const diamondCoreRef = useRef<THREE.Mesh>(null);
  const plasmaShaderRef = useRef<THREE.ShaderMaterial>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const titleGroupRef = useRef<THREE.Group>(null);

  const [hovered, setHovered] = useState(false);
  const pulseBoost = useRef(0);

  const plasmaUniforms = useMemo(
    () => createFresnelUniforms("#1a0305", "#ef4444", 1.85, 0.95),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    pulseBoost.current = THREE.MathUtils.damp(pulseBoost.current, 0, 2.8, dt);
    const speed = 1 + pulseBoost.current * 5.0 + (hovered ? 0.7 : 0);

    if (plasmaShaderRef.current) {
      plasmaShaderRef.current.uniforms.uTime!.value = t;
      plasmaShaderRef.current.uniforms.uIntensity!.value =
        1.75 + pulseBoost.current * 1.4 + (hovered ? 0.45 : 0);
    }

    if (gimbalARef.current) {
      gimbalARef.current.rotation.y += dt * 0.42 * speed;
      gimbalARef.current.rotation.x = Math.sin(t * 0.45) * 0.32;
    }
    if (gimbalBRef.current) {
      gimbalBRef.current.rotation.x -= dt * 0.55 * speed;
      gimbalBRef.current.rotation.z += dt * 0.28 * speed;
    }
    if (gimbalCRef.current) {
      gimbalCRef.current.rotation.z -= dt * 0.64 * speed;
      gimbalCRef.current.rotation.y = Math.cos(t * 0.5) * 0.48;
    }
    if (diamondCoreRef.current) {
      diamondCoreRef.current.rotation.y -= dt * 0.9 * speed;
      diamondCoreRef.current.rotation.x += dt * 0.4 * speed;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = t * 0.35;
      satellitesRef.current.rotation.z = Math.sin(t * 0.3) * 0.14;
    }

    if (titleGroupRef.current) {
      const targetRotY = state.pointer.x * 0.22;
      const targetRotX = -state.pointer.y * 0.14;
      titleGroupRef.current.rotation.y = THREE.MathUtils.damp(
        titleGroupRef.current.rotation.y,
        targetRotY,
        5.5,
        dt
      );
      titleGroupRef.current.rotation.x = THREE.MathUtils.damp(
        titleGroupRef.current.rotation.x,
        targetRotX,
        5.5,
        dt
      );
    }
  });

  const titleScale = isMobile ? 0.52 : 0.96;

  return (
    <group position={[0, 0, 0]}>
      <pointLight
        position={[0, 1.8, 1.8]}
        intensity={hovered ? 4.8 : 3.2}
        distance={18}
        color="#ef4444"
      />

      {/* Local floating crimson micro-sparkles around the Dyson Reactor */}
      <Sparkles
        count={isMobile ? 35 : 80}
        scale={[9, 5, 6]}
        position={[0, 1.6, -0.5]}
        size={2.4}
        speed={0.45}
        color="#ef4444"
      />

      {/* ====================================================================
          CENTERPIECE: MACHINED DYSON GIMBAL REACTOR + FRESNEL PLASMA CORE
      ==================================================================== */}
      <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.28}>
        <group
          ref={reactorRef}
          position={[0, 1.55, -1.35]}
          scale={isMobile ? 0.78 : 1.05}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            pulseBoost.current = 1.8;
          }}
        >
          {/* Outer Gimbal A: Brushed Obsidian-Chrome Ring + Crimson Liner */}
          <group ref={gimbalARef}>
            <mesh>
              <torusGeometry args={[2.35, 0.075, 20, 96]} />
              <meshPhysicalMaterial
                color="#141418"
                metalness={0.96}
                roughness={0.14}
                clearcoat={1}
                clearcoatRoughness={0.1}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[2.24, 0.018, 12, 96]} />
              <meshBasicMaterial color="#ef4444" toneMapped={false} />
            </mesh>
          </group>

          {/* Mid Gimbal B */}
          <group ref={gimbalBRef}>
            <mesh>
              <torusGeometry args={[1.82, 0.058, 18, 84]} />
              <meshPhysicalMaterial
                color="#1c1c22"
                metalness={0.95}
                roughness={0.16}
                clearcoat={1}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[1.73, 0.016, 12, 84]} />
              <meshBasicMaterial color="#dc2626" toneMapped={false} />
            </mesh>
          </group>

          {/* Inner Gimbal C */}
          <group ref={gimbalCRef}>
            <mesh>
              <torusGeometry args={[1.34, 0.042, 16, 72]} />
              <meshStandardMaterial
                color="#f5f0e6"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          </group>

          {/* Custom GLSL Fresnel Plasma Energy Sphere */}
          <mesh>
            <sphereGeometry args={[0.98, 48, 48]} />
            <shaderMaterial
              ref={plasmaShaderRef}
              vertexShader={FRESNEL_VERTEX_SHADER}
              fragmentShader={FRESNEL_FRAGMENT_SHADER}
              uniforms={plasmaUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Inner Faceted Chrome-Obsidian Diamond Core */}
          <mesh ref={diamondCoreRef}>
            <octahedronGeometry args={[0.62, 0]} />
            <meshPhysicalMaterial
              color="#0b0b0e"
              emissive="#7f1d1d"
              emissiveIntensity={0.85}
              metalness={0.95}
              roughness={0.1}
              clearcoat={1}
            />
          </mesh>

          {/* Orbiting Satellite Shards */}
          <group ref={satellitesRef}>
            {Array.from({ length: 8 }).map((_, idx) => {
              const a = (idx / 8) * Math.PI * 2;
              const r = 2.85;
              return (
                <mesh
                  key={idx}
                  position={[
                    Math.cos(a) * r,
                    Math.sin(a * 3) * 0.35,
                    Math.sin(a) * r,
                  ]}
                  rotation={[a, a, 0]}
                >
                  <octahedronGeometry args={[0.09, 0]} />
                  <meshBasicMaterial
                    color={idx % 2 === 0 ? "#ef4444" : "#f5f0e6"}
                    toneMapped={false}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      </Float>

      {/* ====================================================================
          5-LAYER EXTRUDED 3D TYPOGRAPHY: "MANISH MOTIRALE"
      ==================================================================== */}
      <group
        ref={titleGroupRef}
        position={[0, isMobile ? 1.85 : 1.58, 1.35]}
        scale={titleScale}
      >
        {/* Depth extrusion stack for true 3D thickness under parallax */}
        {[-0.14, -0.105, -0.07, -0.035].map((zOff, i) => (
          <Text
            key={zOff}
            font={FONT_URL}
            fontSize={0.72}
            letterSpacing={0.09}
            anchorX="center"
            anchorY="middle"
            position={[0, 0, zOff]}
          >
            {PROFILE.heroDisplayName}
            <meshStandardMaterial
              color={i === 0 ? "#ef4444" : "#450a0a"}
              emissive={i === 0 ? "#dc2626" : "#2a0507"}
              emissiveIntensity={i === 0 ? 1.4 : 0.5}
              metalness={0.85}
              roughness={0.2}
              toneMapped={false}
            />
          </Text>
        ))}

        {/* Crisp Chrome-Bone Front Face */}
        <Text
          font={FONT_URL}
          fontSize={0.72}
          letterSpacing={0.09}
          anchorX="center"
          anchorY="middle"
          position={[0, 0, 0]}
          outlineWidth={0.01}
          outlineColor="#dc2626"
        >
          {PROFILE.heroDisplayName}
          <meshPhysicalMaterial
            color="#f5f0e6"
            metalness={0.45}
            roughness={0.18}
            clearcoat={0.9}
          />
        </Text>

        {/* Glowing Laser Horizon Accent Bar */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[3.4, 0.018, 0.02]} />
          <meshBasicMaterial color="#ef4444" toneMapped={false} />
        </mesh>

        <Text
          font={FONT_URL}
          fontSize={0.135}
          letterSpacing={0.26}
          anchorX="center"
          anchorY="middle"
          position={[0, -0.68, 0]}
        >
          FULL-STACK ARCHITECT // SPPU 9.02 CGPA
          <meshBasicMaterial color="#fca5a5" toneMapped={false} />
        </Text>
      </group>
    </group>
  );
}
