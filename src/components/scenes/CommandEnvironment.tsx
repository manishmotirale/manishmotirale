"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { STATIONS } from "@/data/portfolio";

interface CommandEnvironmentProps {
  isMobile: boolean;
}

const FLOOR_GRID_VERTEX = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOR_GRID_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCamPos;
  varying vec3 vWorld;

  float grid(vec2 p, float s, float w) {
    vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s);
    return 1.0 - min(min(g.x, g.y) / w, 1.0);
  }

  void main() {
    float g1 = grid(vWorld.xz, 2.0, 1.0);
    float g2 = grid(vWorld.xz, 8.0, 1.5);
    float dist = length(vWorld.xz - uCamPos.xz);
    float fade = smoothstep(46.0, 3.0, dist);

    // Glowing highway center rails running through all 7 stations
    float railL = smoothstep(0.09, 0.0, abs(vWorld.x + 3.4));
    float railR = smoothstep(0.09, 0.0, abs(vWorld.x - 3.4));
    float pulse = 0.55 + 0.45 * sin(vWorld.z * 0.25 + uTime * 2.4);

    vec3 col = vec3(0.24, 0.22, 0.24) * g1 * 0.18
             + vec3(0.86, 0.16, 0.16) * g2 * 0.45 * pulse
             + vec3(0.95, 0.26, 0.26) * (railL + railR) * 0.65 * pulse;

    float alpha = clamp((g1 * 0.16 + g2 * 0.45 + (railL + railR) * 0.7) * fade, 0.0, 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function CommandEnvironment({ isMobile }: CommandEnvironmentProps) {
  const gridShaderRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3(0, 1.6, 10) },
    }),
    []
  );

  // Deep-space twinkling star dome surrounding the corridor
  const starGeo = useMemo(() => {
    const count = isMobile ? 600 : 1800;
    const positions = new Float32Array(count * 3);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const y = -2 + rand() * 32;
      const r = 16 + rand() * 34;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = 16 - rand() * 165;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useFrame((state) => {
    if (gridShaderRef.current) {
      gridShaderRef.current.uniforms.uTime!.value = state.clock.elapsedTime;
      gridShaderRef.current.uniforms.uCamPos!.value.copy(state.camera.position);
    }
  });

  return (
    <>
      <color attach="background" args={["#040406"]} />
      <fog attach="fog" args={["#040406", 11, 25]} />

      {/* Procedural HDRI Studio Environment so Chrome, Glass & Brushed Obsidian gleam realistically */}
      <Environment frames={1} resolution={256}>
        <color attach="background" args={["#050507"]} />
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#ef4444"
          position={[0, 8, -10]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f5f0e6"
          position={[10, 4, 6]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[12, 3, 1]}
        />
        <Lightformer
          form="ring"
          intensity={4.2}
          color="#dc2626"
          position={[-10, 3, -6]}
          rotation={[0, Math.PI / 2, 0]}
          scale={8}
        />
      </Environment>

      <ambientLight intensity={0.4} color="#f5f0e6" />
      <directionalLight position={[8, 14, 10]} intensity={1.35} color="#fff5eb" />
      <directionalLight position={[-9, 6, -8]} intensity={0.95} color="#ef4444" />

      {/* Deep Space Star Dome */}
      <points geometry={starGeo} frustumCulled={false}>
        <pointsMaterial
          size={0.085}
          color="#f5f0e6"
          transparent
          opacity={0.55}
          sizeAttenuation
        />
      </points>

      {/* Wet Obsidian Planar Mirror Floor (Real 3D Reflections!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.85, -60]}>
        <planeGeometry args={[70, 175]} />
        <MeshReflectorMaterial
          blur={isMobile ? [120, 40] : [280, 90]}
          resolution={isMobile ? 256 : 512}
          mixBlur={0.85}
          mixStrength={isMobile ? 14 : 26}
          roughness={0.55}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.35}
          color="#07070a"
          metalness={0.82}
          mirror={0.65}
        />
      </mesh>

      {/* Crisp Shader Laser Grid & Dual Energy Rails overlaid slightly above the mirror floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.835, -60]}>
        <planeGeometry args={[64, 175]} />
        <shaderMaterial
          ref={gridShaderRef}
          vertexShader={FLOOR_GRID_VERTEX}
          fragmentShader={FLOOR_GRID_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Sci-Fi Angled Portal Gates framing the flight corridor between stations */}
      <group>
        {STATIONS.map((station) => {
          const z = station.cameraLookAt[2];
          return (
            <group key={station.id} position={[0, 0, z - 8]}>
              {/* Left & Right Angled Brushed-Chrome + Crimson Portal Fins */}
              <group position={[-6.8, 1.5, 0]} rotation={[0, 0, -0.18]}>
                <mesh>
                  <boxGeometry args={[0.24, 6.8, 0.55]} />
                  <meshStandardMaterial
                    color="#111115"
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0.14, 0, 0]}>
                  <boxGeometry args={[0.04, 6.4, 0.08]} />
                  <meshBasicMaterial color="#dc2626" toneMapped={false} />
                </mesh>
              </group>

              <group position={[6.8, 1.5, 0]} rotation={[0, 0, 0.18]}>
                <mesh>
                  <boxGeometry args={[0.24, 6.8, 0.55]} />
                  <meshStandardMaterial
                    color="#111115"
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[-0.14, 0, 0]}>
                  <boxGeometry args={[0.04, 6.4, 0.08]} />
                  <meshBasicMaterial color="#dc2626" toneMapped={false} />
                </mesh>
              </group>

              {/* Station Floor Landing Pad Ring */}
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -1.82, 8]}
              >
                <ringGeometry args={[3.5, 3.62, 64]} />
                <meshBasicMaterial
                  color="#ef4444"
                  transparent
                  opacity={0.42}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
}
