import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";

import Motorcycle from "./Motorcycle";
import TestRoad from "./TestRoad";
import TrafficManager from "./traffic/TrafficManager";
import PursuitMotorcycle from "./traffic/PursuitMotorcycle";
import useGameControls from "./useGameControls";
import { isWorldPositionBlocked } from "./worldColliders";
import {
  createMotorcycleState,
  resetMotorcycleState,
  stepMotorcyclePhysics,
  wrapAngle,
} from "./motorcyclePhysics";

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

function GameScene({
  onSpeedChange,
  onCameraChange,
  onCrashChange,
  onHeatChange,
  onPursuitChange,
  cameraMode,
  trafficPositionsRef,
  bikeConfig,
  keysRef,
}) {
  const bikeRef = useRef();
  const keys = useGameControls(keysRef);

  const speedRef = useRef(0);
  const physicsRef = useRef(
    createMotorcycleState(RESPAWN_POSITION.x, RESPAWN_POSITION.z, 0)
  );

  const cameraModeRef = useRef("third");
  const cameraYawRef = useRef(0);
  const cameraInitializedRef = useRef(false);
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

  const cameraPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const desiredLookTarget = useRef(new THREE.Vector3());
  const cameraUp = useRef(new THREE.Vector3(0, 1, 0));
  const worldUp = useRef(new THREE.Vector3(0, 1, 0));

  useFrame((state, delta) => {
    if (!bikeRef.current) return;

    const camera = state.camera;
    const dt = Math.min(delta, 0.05);
    const bike = bikeRef.current;
    const physics = physicsRef.current;

    // Ensure root bike transform uses Y-first rotation order and starts at respawn.
    if (!cameraInitializedRef.current) {
      bike.rotation.order = "YXZ";
      bike.position.set(
        RESPAWN_POSITION.x,
        RESPAWN_POSITION.y,
        RESPAWN_POSITION.z
      );
      bike.rotation.set(0, 0, 0);
      cameraYawRef.current = 0;
      desiredLookTarget.current.set(
        RESPAWN_POSITION.x,
        RESPAWN_POSITION.y + 1.2,
        RESPAWN_POSITION.z - 2
      );
      lookTarget.current.copy(desiredLookTarget.current);
      cameraInitializedRef.current = true;
    }

    // Camera switching
    const cameraKey = Boolean(keys.current.KeyC);
    let cameraSwitched = false;

    if (!crashedRef.current && cameraKey && !previousCameraKey.current) {
      const nextMode =
        cameraModeRef.current === "third" ? "first" : "third";

      cameraModeRef.current = nextMode;
      cameraSwitched = true;
      onCameraChange(nextMode);
    }

    previousCameraKey.current = cameraKey;

    // Handle crash countdown and respawn.
    if (crashedRef.current) {
      crashTimerRef.current -= dt;

      if (crashTimerRef.current <= 0) {
        resetMotorcycleState(
          physics,
          RESPAWN_POSITION.x,
          RESPAWN_POSITION.z,
          0
        );

        bike.position.set(
          RESPAWN_POSITION.x,
          RESPAWN_POSITION.y,
          RESPAWN_POSITION.z
        );
        bike.rotation.set(0, 0, 0);
        bike.steering = 0;

        speedRef.current = 0;
        cameraYawRef.current = 0;
        cameraSwitched = true;

        heatRef.current = 0;
        pursuitRef.current.active = false;
        pursuitRef.current.speed = 0;

        onHeatChange(0);
        onPursuitChange(false);

        crashedRef.current = false;
        onCrashChange(false);
      }
    } else {
      const accelerating = Boolean(
        keys.current.KeyW || keys.current.ArrowUp
      );

      const braking = Boolean(
        keys.current.KeyS ||
          keys.current.ArrowDown ||
          keys.current.Space
      );

      const left = Boolean(keys.current.KeyA || keys.current.ArrowLeft);
      const right = Boolean(keys.current.KeyD || keys.current.ArrowRight);

      // Step GTA-style arcade motorcycle physics (velocity, heading, slip/grip, lean).
      stepMotorcyclePhysics(
        physics,
        { accelerating, braking, left, right },
        bikeConfig,
        dt,
        isWorldPositionBlocked
      );

      // Sync physics root transform ONLY (visual lean is handled inside Motorcycle.jsx).
      bike.position.set(physics.x, RESPAWN_POSITION.y, physics.z);
      bike.rotation.y = physics.yaw;
      bike.steering = physics.steerAngle;

      speedRef.current = physics.speed;

      // Heat rises during sustained high-speed riding.
      if (speedRef.current >= HEAT_START_SPEED) {
        heatRef.current += 9 * dt;
      } else if (speedRef.current <= HEAT_COOL_SPEED) {
        heatRef.current -= 12 * dt;
      } else {
        heatRef.current -= 3 * dt;
      }

      heatRef.current = THREE.MathUtils.clamp(heatRef.current, 0, 100);

      // Activate pursuit when the heat meter fills.
      if (
        !pursuitRef.current.active &&
        heatRef.current >= HEAT_ACTIVATION
      ) {
        const yaw = physics.yaw;

        pursuitRef.current.active = true;
        pursuitRef.current.x =
          physics.x + Math.sin(yaw) * PURSUIT_SPAWN_DISTANCE;
        pursuitRef.current.z =
          physics.z + Math.cos(yaw) * PURSUIT_SPAWN_DISTANCE;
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
        const dx = physics.x - pursuer.x;
        const dz = physics.z - pursuer.z;
        const distance = Math.hypot(dx, dz);

        if (distance > 0.001) {
          const desiredYaw = Math.atan2(-dx, -dz);
          const angleDifference = wrapAngle(desiredYaw - pursuer.yaw);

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

          const step = Math.min(distance, pursuer.speed * dt);

          pursuer.x += -Math.sin(pursuer.yaw) * step;
          pursuer.z += -Math.cos(pursuer.yaw) * step;
        }
      }

      // Player versus regular traffic and pursuit motorcycle collision.
      let hitNPC = false;

      if (speedRef.current > 8) {
        const minimumDistance =
          PLAYER_COLLISION_RADIUS + NPC_COLLISION_RADIUS;
        const minimumDistanceSquared = minimumDistance * minimumDistance;

        for (const npc of trafficPositionsRef.current) {
          const dx = physics.x - npc.x;
          const dz = physics.z - npc.z;

          if (dx * dx + dz * dz < minimumDistanceSquared) {
            hitNPC = true;
            break;
          }
        }

        if (!hitNPC && pursuitRef.current.active) {
          const dx = physics.x - pursuitRef.current.x;
          const dz = physics.z - pursuitRef.current.z;

          hitNPC = dx * dx + dz * dz < minimumDistanceSquared;
        }
      }

      if (hitNPC) {
        crashedRef.current = true;
        crashTimerRef.current = CRASH_DURATION;

        physics.vx = 0;
        physics.vz = 0;
        physics.speed = 0;
        physics.forwardSpeedWorld = 0;
        physics.lateralSpeedWorld = 0;
        physics.steeringInput = 0;
        physics.steerAngle = 0;
        physics.yawRate = 0;
        physics.leanAngle = 0;
        physics.pitchAngle = 0;
        physics.handlebarAngle = 0;

        speedRef.current = 0;
        heatRef.current = 0;

        pursuitRef.current.active = false;
        pursuitRef.current.speed = 0;

        bike.steering = 0;

        onHeatChange(0);
        onPursuitChange(false);
        onCrashChange(true);
      }
    }

    // Camera tracking
    const yaw = physics.yaw;
    const speedRatio = THREE.MathUtils.clamp(
      physics.speed / bikeConfig.maxSpeed,
      0,
      1
    );

    if (cameraModeRef.current === "third") {
      // Blend heading with actual travel vector so turns read along the curved trajectory.
      let targetCameraYaw = yaw;
      const moveSpeed = Math.hypot(physics.vx, physics.vz);
      if (moveSpeed > 1.2) {
        const travelYaw = Math.atan2(-physics.vx, -physics.vz);
        targetCameraYaw = wrapAngle(
          yaw + wrapAngle(travelYaw - yaw) * 0.28
        );
      }

      if (cameraSwitched) {
        cameraYawRef.current = targetCameraYaw;
      } else {
        const followRate = THREE.MathUtils.lerp(4.6, 6.2, speedRatio);
        const yawDiff = wrapAngle(targetCameraYaw - cameraYawRef.current);
        cameraYawRef.current = wrapAngle(
          cameraYawRef.current + yawDiff * (1 - Math.exp(-followRate * dt))
        );
      }

      const camYaw = cameraYawRef.current;
      const followDistance = THREE.MathUtils.lerp(5.8, 6.9, speedRatio);
      const followHeight = THREE.MathUtils.lerp(3.05, 3.25, speedRatio);
      // Slight lateral offset exposes the motorcycle's lean silhouette cleanly.
      const lateralOffset = -physics.leanAngle * 0.55;

      const backX = Math.sin(camYaw);
      const backZ = Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      cameraPosition.current.set(
        bike.position.x + backX * followDistance + rightX * lateralOffset,
        bike.position.y + followHeight,
        bike.position.z + backZ * followDistance + rightZ * lateralOffset
      );

      const lookAhead = THREE.MathUtils.lerp(1.6, 2.8, speedRatio);
      desiredLookTarget.current.set(
        bike.position.x - Math.sin(yaw) * lookAhead,
        bike.position.y + 1.2,
        bike.position.z - Math.cos(yaw) * lookAhead
      );

      // Attach tightly to bike position so speed never leaves the camera lagging far behind.
      if (cameraSwitched) {
        camera.position.copy(cameraPosition.current);
        lookTarget.current.copy(desiredLookTarget.current);
      } else {
        camera.position.copy(cameraPosition.current);
        lookTarget.current.lerp(
          desiredLookTarget.current,
          1 - Math.exp(-14 * dt)
        );
      }

      // Keep horizon level in third person so bike leaning is unmistakable.
      camera.up.copy(worldUp.current);
      camera.lookAt(lookTarget.current);

      // Subtle dynamic FOV for speed sensation.
      const targetFov = THREE.MathUtils.lerp(65, 73, speedRatio);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, dt);
        camera.updateProjectionMatrix();
      }
    } else {
      // First-person: anchor directly to rider head position so high speed never pulls camera behind the torso.
      const headOffsetX = -physics.leanAngle * 0.22;
      const headOffsetY = 2.02 - Math.abs(physics.leanAngle) * 0.1;
      const headOffsetZ = -0.02;

      cameraPosition.current.set(headOffsetX, headOffsetY, headOffsetZ);
      cameraPosition.current.applyAxisAngle(worldUp.current, yaw);
      cameraPosition.current.add(bike.position);

      camera.position.copy(cameraPosition.current);

      // Subtle corner-anticipation look vector following actual heading.
      const lookYaw = yaw + physics.yawRate * 0.07;
      desiredLookTarget.current.set(
        bike.position.x - Math.sin(lookYaw) * 24,
        bike.position.y + 1.9 + physics.pitchAngle * 6,
        bike.position.z - Math.cos(lookYaw) * 24
      );

      if (cameraSwitched) {
        lookTarget.current.copy(desiredLookTarget.current);
      } else {
        lookTarget.current.lerp(
          desiredLookTarget.current,
          1 - Math.exp(-20 * dt)
        );
      }

      // Gentle camera roll (~6° max) communicates lean naturally without disorienting tilt.
      const subtleRoll = physics.leanAngle * 0.18;
      cameraUp.current
        .set(-Math.sin(subtleRoll), Math.cos(subtleRoll), 0)
        .applyAxisAngle(worldUp.current, yaw);

      camera.up.copy(cameraUp.current);
      camera.lookAt(lookTarget.current);

      const targetFov = THREE.MathUtils.lerp(66, 74, speedRatio);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, dt);
        camera.updateProjectionMatrix();
      }
    }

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

      <TrafficManager trafficPositionsRef={trafficPositionsRef} />

      <PursuitMotorcycle pursuitRef={pursuitRef} />

      <Motorcycle
        bikeRef={bikeRef}
        speedRef={speedRef}
        physicsRef={physicsRef}
        firstPerson={cameraMode === "first"}
        bikeConfig={bikeConfig}
      />
    </>
  );
}

export default function GameCanvas({ bikeConfig, keysRef }) {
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
          keysRef={keysRef}
        />
      </Canvas>

      <div className="game-hud">
        <div className="hud-title">
          REVBOUND
          <span className="hud-bike-name">{bikeConfig.name}</span>
        </div>

        <div className="camera-indicator">
          {cameraMode === "third" ? "THIRD PERSON" : "FIRST PERSON"}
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
