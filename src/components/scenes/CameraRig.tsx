"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STATIONS } from "@/data/portfolio";
import type { SceneTelemetry } from "./sceneTypes";

interface CameraRigProps {
  telemetryRef: React.MutableRefObject<SceneTelemetry>;
  reducedMotion: boolean;
}

export function CameraRig({ telemetryRef, reducedMotion }: CameraRigProps) {
  const { size } = useThree();

  const { posCurve, lookCurve } = useMemo(() => {
    const posPoints = STATIONS.map(
      (s) => new THREE.Vector3(s.cameraPos[0], s.cameraPos[1], s.cameraPos[2])
    );
    const lookPoints = STATIONS.map(
      (s) =>
        new THREE.Vector3(
          s.cameraLookAt[0],
          s.cameraLookAt[1],
          s.cameraLookAt[2]
        )
    );
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "catmullrom", 0.35),
      lookCurve: new THREE.CatmullRomCurve3(
        lookPoints,
        false,
        "catmullrom",
        0.35
      ),
    };
  }, []);

  const currentPos = useRef(
    new THREE.Vector3(
      STATIONS[0]!.cameraPos[0],
      STATIONS[0]!.cameraPos[1],
      STATIONS[0]!.cameraPos[2]
    )
  );
  const currentLook = useRef(
    new THREE.Vector3(
      STATIONS[0]!.cameraLookAt[0],
      STATIONS[0]!.cameraLookAt[1],
      STATIONS[0]!.cameraLookAt[2]
    )
  );

  const desiredPosRef = useRef(new THREE.Vector3());
  const desiredLookRef = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const telemetry = telemetryRef.current;
    const t = THREE.MathUtils.clamp(telemetry.scrollProgress, 0, 1);
    const desiredPos = desiredPosRef.current;
    const desiredLook = desiredLookRef.current;

    // Pull back slightly on narrow portrait screens so 3D titles & sculptures fit comfortably
    const aspect = size.width / Math.max(1, size.height);
    const portraitPullback = aspect < 0.85 ? (0.85 - aspect) * 5.2 : 0;

    if (telemetry.focusedProjectTarget) {
      const [tx, ty, tz] = telemetry.focusedProjectTarget;
      desiredPos.set(tx * 0.65, ty + 0.35, tz + 3.6 + portraitPullback * 0.5);
      desiredLook.set(tx, ty, tz);
    } else {
      posCurve.getPointAt(t, desiredPos);
      lookCurve.getPointAt(t, desiredLook);

      desiredPos.z += portraitPullback;
      if (aspect < 0.85) {
        // Center horizontal camera offset slightly on mobile so 3D objects stay centered
        desiredPos.x *= 0.42;
      }

      if (!reducedMotion) {
        const parallaxX = state.pointer.x * (aspect < 0.85 ? 0.25 : 0.62);
        const parallaxY = state.pointer.y * (aspect < 0.85 ? 0.18 : 0.38);
        desiredPos.x += parallaxX;
        desiredPos.y += parallaxY;
      }
    }

    const smoothLambda = reducedMotion ? 16 : 6.2;
    const dt = Math.min(delta, 0.05);

    currentPos.current.x = THREE.MathUtils.damp(
      currentPos.current.x,
      desiredPos.x,
      smoothLambda,
      dt
    );
    currentPos.current.y = THREE.MathUtils.damp(
      currentPos.current.y,
      desiredPos.y,
      smoothLambda,
      dt
    );
    currentPos.current.z = THREE.MathUtils.damp(
      currentPos.current.z,
      desiredPos.z,
      smoothLambda,
      dt
    );

    currentLook.current.x = THREE.MathUtils.damp(
      currentLook.current.x,
      desiredLook.x,
      smoothLambda + 1.5,
      dt
    );
    currentLook.current.y = THREE.MathUtils.damp(
      currentLook.current.y,
      desiredLook.y,
      smoothLambda + 1.5,
      dt
    );
    currentLook.current.z = THREE.MathUtils.damp(
      currentLook.current.z,
      desiredLook.z,
      smoothLambda + 1.5,
      dt
    );

    state.camera.position.copy(currentPos.current);
    state.camera.lookAt(currentLook.current);
  });

  return null;
}
