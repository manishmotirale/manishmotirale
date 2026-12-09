"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Sparkles, Text } from "@react-three/drei";
import * as THREE from "three";
import {
  COLLEGE_LIFE,
  HOBBIES,
  NOTEBOOK_EASTER_EGG,
} from "@/data/portfolio";
import type { SceneTelemetry } from "../sceneTypes";
import {
  createFresnelUniforms,
  FRESNEL_FRAGMENT_SHADER,
  FRESNEL_VERTEX_SHADER,
} from "../shaders";

const FONT_URL = "/fonts/SpaceGrotesk-Bold.ttf";

interface ContactStation3DProps {
  telemetryRef: React.MutableRefObject<SceneTelemetry>;
  onToggleNotebook: () => void;
  isMobile: boolean;
}

export function ContactStation3D({
  telemetryRef,
  onToggleNotebook,
  isMobile,
}: ContactStation3DProps) {
  const portalARef = useRef<THREE.Mesh>(null);
  const portalBRef = useRef<THREE.Mesh>(null);
  const portalShaderRef = useRef<THREE.ShaderMaterial>(null);
  const shardsGroupRef = useRef<THREE.Group>(null);
  const notebookGroupRef = useRef<THREE.Group>(null);
  const coverHingeRef = useRef<THREE.Group>(null);
  const [notebookHovered, setNotebookHovered] = useState(false);

  const memoryCards = [...HOBBIES, ...COLLEGE_LIFE];

  const portalUniforms = useMemo(
    () => createFresnelUniforms("#120306", "#ef4444", 1.75, 0.85),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (portalShaderRef.current) {
      portalShaderRef.current.uniforms.uTime!.value = t;
    }
    if (portalARef.current) {
      portalARef.current.rotation.z = t * 0.35;
    }
    if (portalBRef.current) {
      portalBRef.current.rotation.z = -t * 0.52;
      portalBRef.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    }
    if (shardsGroupRef.current) {
      shardsGroupRef.current.rotation.y = t * 0.16;
    }

    if (notebookGroupRef.current) {
      notebookGroupRef.current.position.y =
        (isMobile ? 2.25 : 1.75) +
        Math.sin(t * 1.5) * 0.1 +
        (notebookHovered ? 0.1 : 0);
      notebookGroupRef.current.rotation.y =
        0.34 + Math.sin(t * 0.7) * 0.08 + state.pointer.x * 0.14;
    }

    if (coverHingeRef.current) {
      const targetAngle = telemetryRef.current.notebookOpen ? -2.3 : 0;
      coverHingeRef.current.rotation.y = THREE.MathUtils.damp(
        coverHingeRef.current.rotation.y,
        targetAngle,
        6.5,
        dt
      );
    }
  });

  return (
    <group position={[0, 0, -108]} scale={isMobile ? 0.75 : 1}>
      <pointLight
        position={[0, 2.6, 2.5]}
        intensity={3.0}
        distance={16}
        color="#ef4444"
      />

      {/* ====================================================================
          QUANTUM UPLINK STARGATE + ORBITING MEMORY PRISMS
      ==================================================================== */}
      <group position={[isMobile ? 0 : 1.95, 1.55, -1.35]}>
        <mesh ref={portalARef}>
          <torusGeometry args={[2.05, 0.065, 18, 84]} />
          <meshPhysicalMaterial
            color="#15151a"
            metalness={0.95}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={portalBRef}>
          <torusGeometry args={[1.68, 0.022, 12, 84]} />
          <meshBasicMaterial color="#ef4444" toneMapped={false} />
        </mesh>

        {/* Fresnel Energy Vortex Core */}
        <mesh>
          <sphereGeometry args={[0.85, 36, 36]} />
          <shaderMaterial
            ref={portalShaderRef}
            vertexShader={FRESNEL_VERTEX_SHADER}
            fragmentShader={FRESNEL_FRAGMENT_SHADER}
            uniforms={portalUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* 5 Orbiting 3D Memory Prisms (Hobbies & College Moments) */}
        <group ref={shardsGroupRef}>
          {memoryCards.map((card, idx) => {
            const angle = (idx / memoryCards.length) * Math.PI * 2;
            const r = 2.75;
            return (
              <group
                key={card.id}
                position={[
                  Math.cos(angle) * r,
                  Math.sin(angle * 2) * 0.38,
                  Math.sin(angle) * r,
                ]}
                rotation={[0, -angle + Math.PI / 2, 0]}
              >
                <RoundedBox
                  args={[1.12, 0.64, 0.06]}
                  radius={0.05}
                  smoothness={3}
                >
                  <meshPhysicalMaterial
                    color="#0e0e13"
                    emissive="#450a0a"
                    emissiveIntensity={0.65}
                    metalness={0.9}
                    roughness={0.18}
                    clearcoat={1}
                  />
                </RoundedBox>
                <Text
                  font={FONT_URL}
                  fontSize={0.075}
                  maxWidth={0.95}
                  textAlign="center"
                  anchorX="center"
                  anchorY="middle"
                  position={[0, 0, 0.04]}
                >
                  {card.title}
                  <meshBasicMaterial color="#f5f0e6" />
                </Text>
              </group>
            );
          })}
        </group>
      </group>

      {/* ====================================================================
          EASTER EGG: 3D FLOATING BLACK DEBUG NOTEBOOK (CASE FILE #902)
      ==================================================================== */}
      <group
        ref={notebookGroupRef}
        position={[isMobile ? 0 : -2.65, isMobile ? 2.25 : 1.75, 1.35]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setNotebookHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setNotebookHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onToggleNotebook();
        }}
      >
        <Sparkles
          count={24}
          scale={[2.2, 2.4, 1.5]}
          size={2.0}
          speed={0.5}
          color="#ef4444"
        />

        {/* Aura Halo */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.95, 0]}>
          <ringGeometry args={[0.72, 0.82, 40]} />
          <meshBasicMaterial
            color={notebookHovered ? "#ffffff" : "#ef4444"}
            toneMapped={false}
          />
        </mesh>

        {/* Back Black Hardcover */}
        <mesh position={[0, 0, -0.065]}>
          <boxGeometry args={[1.22, 1.62, 0.045]} />
          <meshPhysicalMaterial
            color="#060608"
            emissive={notebookHovered ? "#5c0f12" : "#140405"}
            emissiveIntensity={0.8}
            roughness={0.25}
            metalness={0.7}
            clearcoat={1}
          />
        </mesh>

        {/* Inner Ivory Page Stack + Quote */}
        <mesh position={[0.02, 0, -0.015]}>
          <boxGeometry args={[1.14, 1.52, 0.065]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.65} />
        </mesh>
        <Text
          font={FONT_URL}
          fontSize={0.082}
          maxWidth={0.96}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          position={[0.03, 0.14, 0.024]}
        >
          {"I'll take a critical\nproduction bug...\nand RESOLVE IT!"}
          <meshBasicMaterial color="#991b1b" />
        </Text>

        {/* Brushed-Chrome Spine */}
        <mesh position={[-0.6, 0, -0.01]}>
          <boxGeometry args={[0.06, 1.63, 0.15]} />
          <meshPhysicalMaterial
            color="#22222a"
            metalness={0.95}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>

        {/* Hinged Front Black Hardcover */}
        <group ref={coverHingeRef} position={[-0.59, 0, 0.035]}>
          <mesh position={[0.59, 0, 0]}>
            <boxGeometry args={[1.22, 1.62, 0.045]} />
            <meshPhysicalMaterial
              color="#07070a"
              emissive={notebookHovered ? "#7f1d1d" : "#1c0507"}
              emissiveIntensity={notebookHovered ? 0.95 : 0.4}
              roughness={0.22}
              metalness={0.75}
              clearcoat={1}
            />
          </mesh>

          <Text
            font={FONT_URL}
            fontSize={0.145}
            letterSpacing={0.15}
            anchorX="center"
            anchorY="middle"
            position={[0.61, 0.36, 0.03]}
          >
            {NOTEBOOK_EASTER_EGG.coverTitle}
            <meshBasicMaterial color="#f5f0e6" />
          </Text>
          <Text
            font={FONT_URL}
            fontSize={0.08}
            letterSpacing={0.16}
            anchorX="center"
            anchorY="middle"
            position={[0.61, 0.12, 0.03]}
          >
            {NOTEBOOK_EASTER_EGG.caseLabel}
            <meshBasicMaterial color="#ef4444" toneMapped={false} />
          </Text>
          <Text
            font={FONT_URL}
            fontSize={0.072}
            anchorX="center"
            anchorY="middle"
            position={[0.61, -0.54, 0.03]}
          >
            {notebookHovered ? "CLICK TO OPEN ↗" : "CLICK NOTEBOOK"}
            <meshBasicMaterial color="#fca5a5" toneMapped={false} />
          </Text>
        </group>
      </group>
    </group>
  );
}
