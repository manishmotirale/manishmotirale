"use client";

export type ViewMode = "3d" | "quick";

// Bumped storage key so any previous session immediately starts in the new 3D Experience default
export const VIEW_MODE_STORAGE_KEY = "mm_portfolio_view_mode_v2";

export interface DeviceCapabilities {
  webglSupported: boolean;
  reducedMotion: boolean;
  lowPower: boolean;
  isMobile: boolean;
}

let cachedWebGLSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");

    const supported = Boolean(gl);
    if (gl && "getExtension" in gl) {
      const loseCtx = (gl as WebGLRenderingContext).getExtension(
        "WEBGL_lose_context"
      );
      loseCtx?.loseContext();
    }
    cachedWebGLSupport = supported;
    return supported;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === "undefined") {
    return {
      webglSupported: true,
      reducedMotion: false,
      lowPower: false,
      isMobile: false,
    };
  }

  const webglSupported = detectWebGLSupport();
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const saveData = Boolean(nav.connection?.saveData);
  const lowPower = cores <= 2 || memory <= 2 || saveData;

  return {
    webglSupported,
    reducedMotion,
    lowPower,
    isMobile,
  };
}

/**
 * Default is ALWAYS "3d" whenever WebGL is supported.
 * Only enters "quick" if the visitor explicitly toggled Quick View or WebGL is missing.
 */
export function resolveInitialViewMode(caps: DeviceCapabilities): ViewMode {
  if (!caps.webglSupported) {
    return "quick";
  }

  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (stored === "quick" || stored === "3d") {
        return stored;
      }
    } catch {
      // Ignore storage errors
    }
  }

  return "3d";
}

export function persistViewMode(mode: ViewMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}
