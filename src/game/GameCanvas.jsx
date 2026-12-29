import TrafficManager from "./traffic/TrafficManager";

import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";

import Motorcycle from "./Motorcycle";
import TestRoad from "./TestRoad";
import useGameControls from "./useGameControls";
import { isWorldPositionBlocked } from "./worldColliders";

function GameScene({ onSpeedChange, onCameraChange, cameraMode }) {
  const bikeRef = useRef();
  const keys = useGameControls();

  const speedRef = useRef(0);
  const steeringRef = useRef(0);

  const cameraModeRef = useRef("third");
  const previousCameraKey = useRef(false);
  const uiUpdateTimer = useRef(0);

  const { camera } = useThree();

  const cameraPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const worldUp = new THREE.Vector3(0, 1, 0);

  useFrame((_, delta) => {
    if (!bikeRef.current) return;

    const dt = Math.min(delta, 0.05);
    const bike = bikeRef.current;

    const accelerating =
      keys.current.KeyW || keys.current.ArrowUp;

    const braking =
      keys.current.KeyS ||
      keys.current.ArrowDown ||
      keys.current.Space;

    const left =
      keys.current.KeyA || keys.current.ArrowLeft;

    const right =
      keys.current.KeyD || keys.current.ArrowRight;

    // Camera switching
    const cameraKey = keys.current.KeyC;

    if (cameraKey && !previousCameraKey.current) {
      const nextMode =
        cameraModeRef.current === "third" ? "first" : "third";

      cameraModeRef.current = nextMode;
      onCameraChange(nextMode);
    }

    previousCameraKey.current = cameraKey;

    // Acceleration and braking
    if (accelerating) {
      speedRef.current += 18 * dt;
    } else {
      speedRef.current -= 5 * dt;
    }

    if (braking) {
      speedRef.current -= 30 * dt;
    }

    speedRef.current = THREE.MathUtils.clamp(
      speedRef.current,
      0,
      120
    );

    const speedFactor = speedRef.current / 120;

    // Steering
    const steeringInput = (right ? 1 : 0) - (left ? 1 : 0);

    steeringRef.current = THREE.MathUtils.damp(
      steeringRef.current,
      steeringInput,
      10,
      dt
    );

    const steeringPower = THREE.MathUtils.lerp(
      2.4,
      0.85,
      speedFactor
    );

    bike.rotation.y -=
      steeringRef.current * steeringPower * dt;

    // Calculate intended movement
    const movementSpeed = speedRef.current * 0.12;

    const movementX =
      -Math.sin(bike.rotation.y) * movementSpeed * dt;

    const movementZ =
      -Math.cos(bike.rotation.y) * movementSpeed * dt;

    const currentX = bike.position.x;
    const currentZ = bike.position.z;

    const desiredX = currentX + movementX;
    const desiredZ = currentZ + movementZ;

    // Resolve X and Z separately to allow sliding along obstacles
    let resolvedX = currentX;
    let resolvedZ = currentZ;

    if (!isWorldPositionBlocked(desiredX, currentZ)) {
      resolvedX = desiredX;
    }

    if (!isWorldPositionBlocked(resolvedX, desiredZ)) {
      resolvedZ = desiredZ;
    }

    const collisionOccurred =
      resolvedX !== desiredX || resolvedZ !== desiredZ;

    bike.position.x = resolvedX;
    bike.position.z = resolvedZ;

    // Reduce speed when blocked on both axes
    if (
      collisionOccurred &&
      resolvedX === currentX &&
      resolvedZ === currentZ
    ) {
      speedRef.current = THREE.MathUtils.damp(
        speedRef.current,
        0,
        12,
        dt
      );
    }

    // Lean
    bike.rotation.z = THREE.MathUtils.damp(
      bike.rotation.z,
      -steeringRef.current * speedFactor * 0.25,
      5,
      dt
    );

    bike.steering = steeringRef.current;

    // Camera
    const yaw = bike.rotation.y;

    if (cameraModeRef.current === "third") {
      cameraPosition.current.set(
        Math.sin(yaw) * 6,
        3.2,
        Math.cos(yaw) * 6
      );

      cameraPosition.current.add(bike.position);

      lookTarget.current.copy(bike.position);
      lookTarget.current.y += 1.1;
    } else {
      cameraPosition.current.set(0, 2.05, 0.05);
      cameraPosition.current.applyAxisAngle(worldUp, yaw);
      cameraPosition.current.add(bike.position);

      lookTarget.current.set(
        bike.position.x - Math.sin(yaw) * 20,
        bike.position.y + 1.95,
        bike.position.z - Math.cos(yaw) * 20
      );
    }

    camera.position.lerp(
      cameraPosition.current,
      1 - Math.exp(-8 * dt)
    );

    camera.lookAt(lookTarget.current);

    // HUD
    uiUpdateTimer.current += dt;

    if (uiUpdateTimer.current >= 0.1) {
      onSpeedChange(Math.round(speedRef.current));
      uiUpdateTimer.current = 0;
    }
  });

  return (
    <>
      <Sky sunPosition={[100, 20, 100]} />

      <ambientLight intensity={1.2} />

      <directionalLight
        position={[10, 15, 5]}
        intensity={2}
        castShadow
      />

      <TestRoad />
            <TrafficManager />

            
      <Motorcycle
        bikeRef={bikeRef}
        speedRef={speedRef}
        firstPerson={cameraMode === "first"}
      />
    </>
  );
}

export default function GameCanvas() {
  const [speed, setSpeed] = useState(0);
  const [cameraMode, setCameraMode] = useState("third");

  return (
    <div className="game-container">
      <Canvas
        shadows
        camera={{
          position: [0, 4, 8],
          fov: 65,
        }}
        dpr={[1, 1.5]}
      >
        <GameScene
          onSpeedChange={setSpeed}
          onCameraChange={setCameraMode}
          cameraMode={cameraMode}
        />
      </Canvas>

      <div className="game-hud">
        <div className="hud-title">REVBOUND</div>

        <div className="camera-indicator">
          {cameraMode === "third" ? "THIRD PERSON" : "FIRST PERSON"}
          <span>PRESS C TO SWITCH</span>
        </div>

        <div className="speed-display">
          <span>{speed}</span>
          <small>KM/H</small>
        </div>

        <div className="controls-guide">
          W / ↑ Accelerate<br />
          S / ↓ Brake<br />
          A / ← Steer left<br />
          D / → Steer right<br />
          C Camera switch
        </div>
      </div>
    </div>
  );
}
