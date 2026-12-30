
import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";

import Motorcycle from "./Motorcycle";
import TestRoad from "./TestRoad";
import TrafficManager from "./traffic/TrafficManager";
import PursuitMotorcycle from "./traffic/PursuitMotorcycle";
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

const HEAT_START_SPEED = 75;
const HEAT_COOL_SPEED = 45;
const HEAT_ACTIVATION = 100;
const HEAT_CLEAR_THRESHOLD = 10;

const PURSUIT_MAX_SPEED = 12.8;
const PURSUIT_TURN_RATE = 2.4;
const PURSUIT_SPAWN_DISTANCE = 17;

function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function GameScene({
  onSpeedChange,
  onCameraChange,
  onCrashChange,
  onHeatChange,
  onPursuitChange,
  cameraMode,
  trafficPositionsRef,
  bikeConfig,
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

  const heatRef = useRef(0);
  const pursuitRef = useRef({
    active: false,
    x: 0,
    z: 0,
    yaw: 0,
    speed: 0,
  });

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

        heatRef.current = 0;
        pursuitRef.current.active = false;
        pursuitRef.current.speed = 0;

        onHeatChange(0);
        onPursuitChange(false);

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
        speedRef.current += bikeConfig.acceleration * dt;
      } else {
        speedRef.current -= 5 * dt;
      }

      if (braking) {
        speedRef.current -= bikeConfig.braking * dt;
      }

      speedRef.current = THREE.MathUtils.clamp(
        speedRef.current,
        0,
        bikeConfig.maxSpeed
      );

      const speedFactor = speedRef.current / bikeConfig.maxSpeed;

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
        bikeConfig.steering,
        bikeConfig.steering * 0.35,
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

      // Heat rises during sustained high-speed riding.
      if (speedRef.current >= HEAT_START_SPEED) {
        heatRef.current += 9 * dt;
      } else if (speedRef.current <= HEAT_COOL_SPEED) {
        heatRef.current -= 12 * dt;
      } else {
        heatRef.current -= 3 * dt;
      }

      heatRef.current = THREE.MathUtils.clamp(
        heatRef.current,
        0,
        100
      );

      // Activate pursuit when the heat meter fills.
      if (
        !pursuitRef.current.active &&
        heatRef.current >= HEAT_ACTIVATION
      ) {
        const yaw = bike.rotation.y;

        pursuitRef.current.active = true;
        pursuitRef.current.x =
          bike.position.x + Math.sin(yaw) * PURSUIT_SPAWN_DISTANCE;
        pursuitRef.current.z =
          bike.position.z + Math.cos(yaw) * PURSUIT_SPAWN_DISTANCE;
        pursuitRef.current.yaw = yaw;
        pursuitRef.current.speed = 0;

        onPursuitChange(true);
      }

      // A pursuit ends after the player cools the heat meter.
      if (
        pursuitRef.current.active &&
        heatRef.current <= HEAT_CLEAR_THRESHOLD
      ) {
        pursuitRef.current.active = false;
        pursuitRef.current.speed = 0;
        onPursuitChange(false);
      }

      // Move the pursuit motorcycle toward the player's current position.
      if (pursuitRef.current.active) {
        const pursuer = pursuitRef.current;
        const dx = bike.position.x - pursuer.x;
        const dz = bike.position.z - pursuer.z;
        const distance = Math.hypot(dx, dz);

        if (distance > 0.001) {
          const desiredYaw = Math.atan2(-dx, -dz);
          const angleDifference = wrapAngle(
            desiredYaw - pursuer.yaw
          );

          pursuer.yaw += THREE.MathUtils.clamp(
            angleDifference,
            -PURSUIT_TURN_RATE * dt,
            PURSUIT_TURN_RATE * dt
          );

          pursuer.speed = THREE.MathUtils.damp(
            pursuer.speed,
            PURSUIT_MAX_SPEED,
            2.2,
            dt
          );

          const step = Math.min(
            distance,
            pursuer.speed * dt
          );

          pursuer.x += -Math.sin(pursuer.yaw) * step;
          pursuer.z += -Math.cos(pursuer.yaw) * step;
        }
      }

      // Player versus regular traffic and pursuit motorcycle collision.
      let hitNPC = false;

      if (speedRef.current > 8) {
        const minimumDistance =
          PLAYER_COLLISION_RADIUS + NPC_COLLISION_RADIUS;
        const minimumDistanceSquared =
          minimumDistance * minimumDistance;

        for (const npc of trafficPositionsRef.current) {
          const dx = bike.position.x - npc.x;
          const dz = bike.position.z - npc.z;

          if (
            dx * dx + dz * dz <
            minimumDistanceSquared
          ) {
            hitNPC = true;
            break;
          }
        }

        if (
          !hitNPC &&
          pursuitRef.current.active
        ) {
          const dx = bike.position.x - pursuitRef.current.x;
          const dz = bike.position.z - pursuitRef.current.z;

          hitNPC =
            dx * dx + dz * dz <
            minimumDistanceSquared;
        }
      }

      if (hitNPC) {
        crashedRef.current = true;
        crashTimerRef.current = CRASH_DURATION;

        speedRef.current = 0;
        steeringRef.current = 0;
        heatRef.current = 0;

        pursuitRef.current.active = false;
        pursuitRef.current.speed = 0;

        bike.rotation.z = 0;

        onHeatChange(0);
        onPursuitChange(false);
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

    // HUD updates at a controlled interval instead of every frame.
    uiUpdateTimer.current += dt;

    if (uiUpdateTimer.current >= 0.1) {
      onSpeedChange(Math.round(speedRef.current));
      onHeatChange(Math.round(heatRef.current));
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

      <PursuitMotorcycle pursuitRef={pursuitRef} />

      <Motorcycle
        bikeRef={bikeRef}
        speedRef={speedRef}
        firstPerson={cameraMode === "first"}
        bikeConfig={bikeConfig}
      />
    </>
  );
}

export default function GameCanvas({ bikeConfig }) {
  const [speed, setSpeed] = useState(0);
  const [cameraMode, setCameraMode] = useState("third");
  const [crashed, setCrashed] = useState(false);
  const [heat, setHeat] = useState(0);
  const [pursuitActive, setPursuitActive] = useState(false);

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
          onHeatChange={setHeat}
          onPursuitChange={setPursuitActive}
          cameraMode={cameraMode}
          trafficPositionsRef={trafficPositionsRef}
          bikeConfig={bikeConfig}
        />
      </Canvas>

      <div className="game-hud">
        <div className="hud-title">
          REVBOUND
          <span className="hud-bike-name">{bikeConfig.name}</span>
        </div>

        <div className="camera-indicator">
          {cameraMode === "third"
            ? "THIRD PERSON"
            : "FIRST PERSON"}
          <span>PRESS C TO SWITCH</span>
        </div>

        <div className="heat-panel">
          <div className="heat-heading">
            <span>HEAT</span>
            <span>{Math.round(heat)}%</span>
          </div>

          <div className="heat-track">
            <div
              className={`heat-fill ${heat >= 70 ? "heat-warning" : ""}`}
              style={{ width: `${heat}%` }}
            />
          </div>

          <div
            className={`pursuit-status ${
              pursuitActive ? "pursuit-active" : ""
            }`}
          >
            <span className="status-dot" />
            {pursuitActive ? "PURSUIT ACTIVE" : "NO PURSUIT"}
          </div>

          <div className="heat-hint">
            {pursuitActive
              ? "Slow down to lose the pursuit"
              : "Sustained high speed raises heat"}
          </div>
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
        <div className="crash-overlay">
          <div className="crash-title">WASTED</div>
          <div className="crash-subtitle">YOU CRASHED</div>
          <div className="crash-respawn">RESPAWNING...</div>
        </div>
      )}
    </div>
  );
}
