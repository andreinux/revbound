import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Rider from "./Rider";
import { SPEED_TO_WORLD } from "./motorcyclePhysics";
import { CompleteBikeMesh } from "./models/bikeModels";
import { getBikeModelSpec } from "./models/bikeModelSpecs";

export default function Motorcycle({
  bikeRef,
  speedRef,
  physicsRef,
  pausedRef,
  firstPerson = false,
  bikeConfig,
}) {
  // Visual-only group separated from physics root (bikeRef) so lean/pitch never alter heading or collisions.
  const leanGroupRef = useRef();
  const frontWheel = useRef();
  const frontSteerRef = useRef();
  const rearWheel = useRef();
  const handlebarRef = useRef();

  const spec = getBikeModelSpec(bikeConfig.id);

  useFrame((_, delta) => {
    if (pausedRef?.current) return;

    const dt = Math.min(delta, 0.05);
    const physics = physicsRef?.current;
    const forwardSpeedWorld =
      physics?.forwardSpeedWorld ?? speedRef.current * SPEED_TO_WORLD;

    // Roll wheels proportionally to actual forward ground speed (negative X rotation rolls toward -Z).
    if (frontWheel.current) {
      frontWheel.current.rotation.x -=
        (forwardSpeedWorld / spec.frontRadius) * dt;
    }
    if (rearWheel.current) {
      rearWheel.current.rotation.x -=
        (forwardSpeedWorld / spec.rearRadius) * dt;
    }

    // Visual leaning and subtle acceleration/braking weight transfer on the inner visual group.
    if (leanGroupRef.current) {
      const targetLean = physics?.leanAngle ?? 0;
      const targetPitch = physics?.pitchAngle ?? 0;

      leanGroupRef.current.rotation.order = "YXZ";
      leanGroupRef.current.rotation.z = targetLean;
      leanGroupRef.current.rotation.x = targetPitch;
    }

    // Steering visual: negative rotation.y steers right (+X) when forward is -Z.
    const targetHandlebar =
      physics?.handlebarAngle ?? -(bikeRef.current?.steering ?? 0) * 0.3;

    if (handlebarRef.current) {
      handlebarRef.current.rotation.y = THREE.MathUtils.damp(
        handlebarRef.current.rotation.y,
        targetHandlebar,
        14,
        dt
      );
    }

    if (frontSteerRef.current) {
      frontSteerRef.current.rotation.y = THREE.MathUtils.damp(
        frontSteerRef.current.rotation.y,
        targetHandlebar,
        14,
        dt
      );
    }
  });

  return (
    <group ref={bikeRef}>
      <group ref={leanGroupRef}>
        <CompleteBikeMesh
          bikeConfig={bikeConfig}
          handlebarRef={handlebarRef}
          frontWheelRef={frontWheel}
          frontSteerRef={frontSteerRef}
          rearWheelRef={rearWheel}
        />
        <Rider
          firstPerson={firstPerson}
          bikeConfig={bikeConfig}
          physicsRef={physicsRef}
        />
      </group>
    </group>
  );
}
