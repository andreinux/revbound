
import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";

import Motorcycle from "./Motorcycle";
import TestRoad from "./TestRoad";
import TrafficManager from "./traffic/TrafficManager";
import useGameControls from "./useGameControls";
import { isWorldPositionBlocked } from "./worldColliders";

const RESPAWN_POSITION = {
  x: 0,
  y: 0,
  z: -260,
};

const PLAYER_COLLISION_RADIUS = 0.9;
const NPC_COLLISION_RADIUS = 1.25;
const CRASH_DURATION = 2.5;

function GameScene({
  onSpeedChange,
  onCameraChange,
  onCrashChange,
  cameraMode,
  trafficPositionsRef,
}) {
  const bikeRef = useRef();
  const keys = useGameControls();

  const speedRef = useRef(0);
  const steeringRef = useRef(0);

  const cameraModeRef = useRef("third");
  const previousCameraKey = useRef(false);
  const uiUpdateTimer = useRef(0);

  const crashedRef = useRef(false);
  const crashTimerRef = useRef(0);

  const { camera } = useThree();

  const cameraPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const worldUp = new THREE.Vector3(0, 1, 0);

  useFrame((_, delta) => {
    if (!bikeRef.current) return;

    const dt = Math.min(delta, 0.05);
    const bike = bikeRef.current;

    // Camera switching
    const cameraKey = keys.current.KeyC;

    if (
      !crashedRef.current &&
      cameraKey &&
      !previousCameraKey.current
    ) {
      const nextMode =
        cameraModeRef.current === "third" ? "first" : "third";

      cameraModeRef.current = nextMode;
      onCameraChange(nextMode);
    }

    previousCameraKey.current = cameraKey;

    // Handle crash countdown and respawn.
    if (crashedRef.current) {
      crashTimerRef.current -= dt;

      if (crashTimerRef.current <= 0) {
        bike.position.set(
          RESPAWN_POSITION.x,
          RESPAWN_POSITION.y,
          RESPAWN_POSITION.z
        );

        bike.rotation.set(0, 0, 0);

        speedRef.current = 0;
        steeringRef.current = 0;

        crashedRef.current = false;
        onCrashChange(false);
      }
    } else {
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
      const steeringInput =
        (right ? 1 : 0) - (left ? 1 : 0);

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
        -Math.sin(bike.rotation.y) *
        movementSpeed *
        dt;

      const movementZ =
        -Math.cos(bike.rotation.y) *
        movementSpeed *
        dt;

      const currentX = bike.position.x;
      const currentZ = bike.position.z;

      const desiredX = currentX + movementX;
      const desiredZ = currentZ + movementZ;

      // Resolve world obstacles separately on each axis.
      let resolvedX = currentX;
      let resolvedZ = currentZ;

      if (!isWorldPositionBlocked(desiredX, currentZ)) {
        resolvedX = desiredX;
      }

      if (!isWorldPositionBlocked(resolvedX, desiredZ)) {
        resolvedZ = desiredZ;
      }

      const worldCollision =
        resolvedX !== desiredX ||
        resolvedZ !== desiredZ;

      bike.position.x = resolvedX;
      bike.position.z = resolvedZ;

      if (
        worldCollision &&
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

      // Player versus NPC collision.
      const traffic = trafficPositionsRef.current;

      let hitNPC = false;

      if (speedRef.current > 8) {
        for (const npc of traffic) {
          const dx = bike.position.x - npc.x;
          const dz = bike.position.z - npc.z;

          const distanceSquared = dx * dx + dz * dz;

          const minimumDistance =
            PLAYER_COLLISION_RADIUS +
            NPC_COLLISION_RADIUS;

          if (
            distanceSquared <
            minimumDistance * minimumDistance
          ) {
            hitNPC = true;
            break;
          }
        }
      }

      if (hitNPC) {
        crashedRef.current = true;
        crashTimerRef.current = CRASH_DURATION;

        speedRef.current = 0;
        steeringRef.current = 0;

        bike.rotation.z = 0;

        onCrashChange(true);
      } else {
        // Lean
        bike.rotation.z = THREE.MathUtils.damp(
          bike.rotation.z,
          -steeringRef.current * speedFactor * 0.25,
          5,
          dt
        );
      }

      bike.steering = steeringRef.current;
    }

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

      <TrafficManager
        trafficPositionsRef={trafficPositionsRef}
      />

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
  const [crashed, setCrashed] = useState(false);

  const trafficPositionsRef = useRef([]);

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
          onCrashChange={setCrashed}
          cameraMode={cameraMode}
          trafficPositionsRef={trafficPositionsRef}
        />
      </Canvas>

      <div className="game-hud">
        <div className="hud-title">REVBOUND</div>

        <div className="camera-indicator">
          {cameraMode === "third"
            ? "THIRD PERSON"
            : "FIRST PERSON"}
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

      {crashed && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.78)",
            color: "white",
            fontFamily: "Arial, sans-serif",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: "clamp(64px, 12vw, 120px)",
              fontWeight: 900,
              letterSpacing: "0.12em",
              color: "#e63939",
              textShadow: "0 0 25px rgba(230, 57, 57, 0.5)",
            }}
          >
            WASTED
          </div>

          <div
            style={{
              marginTop: 12,
              fontSize: 16,
              letterSpacing: "0.18em",
              color: "#dddddd",
            }}
          >
            YOU CRASHED
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 13,
              color: "#aaaaaa",
              letterSpacing: "0.12em",
            }}
          >
            RESPAWNING...
          </div>
        </div>
      )}
    </div>
  );
}
