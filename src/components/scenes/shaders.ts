import * as THREE from "three";

/**
 * Custom GLSL Fresnel + Animated Plasma Scanline Shader
 * Gives 3D cores, orbs, and hologram surfaces a genuine sci-fi volumetric glow.
 */
export const FRESNEL_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const FRESNEL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorCore;
  uniform vec3 uColorRim;
  uniform float uIntensity;
  uniform float uOpacity;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float fresnel = pow(1.0 - clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0), 2.3);
    float scan = 0.5 + 0.5 * sin(vLocalPos.y * 14.0 - uTime * 3.2);
    float pulse = 0.82 + 0.18 * sin(uTime * 2.4 + vLocalPos.x * 3.0);

    vec3 col = mix(uColorCore, uColorRim, fresnel);
    col += uColorRim * fresnel * uIntensity * pulse;
    col += uColorRim * scan * 0.16;

    float alpha = clamp(uOpacity * (0.28 + fresnel * 0.85), 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createFresnelUniforms(
  coreHex = "#1a0406",
  rimHex = "#ef4444",
  intensity = 1.4,
  opacity = 0.92
) {
  return {
    uTime: { value: 0 },
    uColorCore: { value: new THREE.Color(coreHex) },
    uColorRim: { value: new THREE.Color(rimHex) },
    uIntensity: { value: intensity },
    uOpacity: { value: opacity },
  };
}

/**
 * Generates a crisp high-DPI procedural holographic CanvasTexture for 3D terminal screens
 * (zero external network latency, reflects natively in MeshReflectorMaterial, zero DOM lag).
 */
export function createHoloProjectTexture(opts: {
  indexLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  pitch: string;
  tech: string[];
  accentHex: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  // Deep obsidian background gradient
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, "#09090d");
  bg.addColorStop(0.55, "#110709");
  bg.addColorStop(1, "#060608");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle holographic grid
  ctx.strokeStyle = "rgba(245, 240, 230, 0.045)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  for (let y = 0; y < 640; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Radial crimson glow
  const glow = ctx.createRadialGradient(820, 140, 20, 820, 140, 420);
  glow.addColorStop(0, "rgba(239, 68, 68, 0.34)");
  glow.addColorStop(1, "rgba(239, 68, 68, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 640);

  // Outer HUD border
  ctx.strokeStyle = opts.accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 604);

  // Top telemetry bar
  ctx.fillStyle = "rgba(220, 38, 38, 0.16)";
  ctx.fillRect(20, 20, 984, 66);

  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 24px monospace";
  ctx.fillText(`ARSENAL // ${opts.indexLabel}`, 48, 61);

  // Badge pill on top right
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`[ ${opts.badge.toUpperCase()} ]`, 972, 61);
  ctx.textAlign = "left";

  // Main Project Title
  ctx.fillStyle = "#f5f0e6";
  ctx.font = "bold 84px sans-serif";
  ctx.fillText(opts.title, 52, 198);

  // Subtitle
  ctx.fillStyle = "#ef4444";
  ctx.font = "600 30px sans-serif";
  ctx.fillText(opts.subtitle, 52, 248);

  // Divider line
  ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 282);
  ctx.lineTo(972, 282);
  ctx.stroke();

  // Wrapped pitch text (2-3 crisp lines)
  ctx.fillStyle = "#e4e4e7";
  ctx.font = "400 30px sans-serif";
  const words = `"${opts.pitch}"`.split(" ");
  let line = "";
  let y = 340;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 900) {
      ctx.fillText(line, 52, y);
      line = w;
      y += 44;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 52, y);

  // Bottom Tech Chips
  let chipX = 52;
  const chipY = 525;
  ctx.font = "bold 22px monospace";
  for (const t of opts.tech.slice(0, 5)) {
    const w = ctx.measureText(t).width + 34;
    if (chipX + w > 760) break;
    ctx.fillStyle = "rgba(24, 24, 28, 0.95)";
    ctx.fillRect(chipX, chipY, w, 46);
    ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(chipX, chipY, w, 46);
    ctx.fillStyle = "#f5f0e6";
    ctx.fillText(t, chipX + 17, chipY + 31);
    chipX += w + 14;
  }

  // Interactive prompt corner
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText("CLICK TO INSPECT ↗", 968, 556);
  ctx.textAlign = "left";

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
