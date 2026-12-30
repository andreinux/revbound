export const SPEED_TO_WORLD = 0.12;
const REFERENCE_LATERAL_ACCEL = 11.5;
// Maps garage steering ratings (1.95 - 2.80) into fun, controllable arcade rad/s.
const STEERING_RATE_SCALE = 0.78;

export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(x, min, max) {
  if (x <= min) return 0;
  if (x >= max) return 1;
  const t = (x - min) / (max - min);
  return t * t * (3 - 2 * t);
}

// Frame-rate-independent exponential smoothing (matches THREE.MathUtils.damp).
export function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function createMotorcycleState(x = 0, z = 0, yaw = 0) {
  return {
    x,
    z,
    yaw,
    vx: 0,
    vz: 0,
    speed: 0, // forward speed in km/h (HUD, heat, collision threshold)
    forwardSpeedWorld: 0, // signed speed along heading (world units/s)
    lateralSpeedWorld: 0, // signed slip speed across heading (world units/s)
    steeringInput: 0, // smoothed driver steering input [-1, 1], +1 = right
    steerAngle: 0, // effective front-end steering angle [-1, 1], +1 = right
    yawRate: 0, // actual angular velocity (rad/s), + = left, - = right
    leanAngle: 0, // visual roll around local +Z (rad), - = lean right, + = lean left
    pitchAngle: 0, // subtle visual pitch around local +X (rad), + = nose up
    handlebarAngle: 0, // visual handlebar rotation around local +Y (rad), - = steer right
    wheelSpinDelta: 0, // radians per frame helper (not required, computed from speed)
  };
}

export function resetMotorcycleState(state, x = 0, z = 0, yaw = 0) {
  state.x = x;
  state.z = z;
  state.yaw = yaw;
  state.vx = 0;
  state.vz = 0;
  state.speed = 0;
  state.forwardSpeedWorld = 0;
  state.lateralSpeedWorld = 0;
  state.steeringInput = 0;
  state.steerAngle = 0;
  state.yawRate = 0;
  state.leanAngle = 0;
  state.pitchAngle = 0;
  state.handlebarAngle = 0;
}

/**
 * Advances GTA-style arcade motorcycle physics by one frame-rate-independent step.
 *
 * Local coordinate convention (matches Motorcycle.jsx):
 *   forward = (0, 0, -1) -> world (-sin(yaw), 0, -cos(yaw))
 *   right   = (1, 0,  0) -> world ( cos(yaw), 0, -sin(yaw))
 *   up      = (0, 1,  0)
 *
 * Turning right (+steeringInput) decreases yaw (yawRate < 0) and leans right (leanAngle < 0).
 * Turning left  (-steeringInput) increases yaw (yawRate > 0) and leans left  (leanAngle > 0).
 */
export function stepMotorcyclePhysics(
  state,
  input,
  bikeConfig,
  dt,
  isPositionBlocked
) {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  if (safeDt === 0) return { worldCollision: false, hardBlocked: false };

  const maxSpeed = bikeConfig.maxSpeed ?? 110;
  const maxSpeedWorld = maxSpeed * SPEED_TO_WORLD;
  const acceleration = bikeConfig.acceleration ?? 18;
  const braking = bikeConfig.braking ?? 34;
  const baseSteering = bikeConfig.steering ?? 2.4;
  const stability = bikeConfig.stability ?? 75;
  const weight = bikeConfig.weight ?? 1.0;

  const steeringResponse = bikeConfig.steeringResponse ?? 8.4;
  const turnInertia = bikeConfig.turnInertia ?? 7.4;
  const highSpeedTurnScale =
    bikeConfig.highSpeedTurnScale ?? lerp(0.42, 0.54, stability / 100);
  const lateralGrip = bikeConfig.lateralGrip ?? 9.5;
  const leanLimit = bikeConfig.leanLimit ?? 0.5;
  const leanResponse = bikeConfig.leanResponse ?? 8.0;
  const turningStability = bikeConfig.turningStability ?? 0.95;

  // 1. Decompose current world velocity into the bike's current forward axis.
  const prevForwardX = -Math.sin(state.yaw);
  const prevForwardZ = -Math.cos(state.yaw);

  const forwardSpeedWorld =
    state.vx * prevForwardX + state.vz * prevForwardZ;

  let speedKmh = Math.max(0, forwardSpeedWorld / SPEED_TO_WORLD);
  const speedRatio = clamp(speedKmh / maxSpeed, 0, 1);

  // 2. Smooth steering input and progressive front-end steering response.
  const targetSteer = clamp(
    (input.right ? 1 : 0) - (input.left ? 1 : 0),
    -1,
    1
  );

  // Returning to center is slightly quicker than initiating a turn so straight-line recovery feels crisp.
  const inputLambda =
    targetSteer === 0
      ? steeringResponse * 1.25 * turningStability
      : steeringResponse;

  state.steeringInput = damp(
    state.steeringInput,
    targetSteer,
    inputLambda,
    safeDt
  );

  if (Math.abs(state.steeringInput) < 0.001 && targetSteer === 0) {
    state.steeringInput = 0;
  }

  // Smooth left-to-right steering transitions based on bike weight and stability.
  const steerAngleLambda = steeringResponse / Math.pow(weight, 0.35);
  state.steerAngle = damp(
    state.steerAngle,
    state.steeringInput,
    steerAngleLambda,
    safeDt
  );

  // 3. Speed-dependent turning authority (no spinning in place, calmer at top speed).
  const lowSpeedAuthority = smoothstep(speedKmh, 0.6, 14);
  const highSpeedBlend = smoothstep(speedKmh, 26, maxSpeed);
  const speedTurnMultiplier = lerp(
    1.0,
    highSpeedTurnScale,
    highSpeedBlend
  );

  // Slight steering boost when actively braking into a tight corner (classic arcade trail-braking).
  const trailBrakeBonus =
    input.braking && speedKmh > 12 ? 1.12 : 1.0;

  const effectiveTurnRate =
    baseSteering *
    STEERING_RATE_SCALE *
    speedTurnMultiplier *
    lowSpeedAuthority *
    trailBrakeBonus;

  // Negative because right (+1) decreases yaw in Three.js right-handed space.
  const targetYawRate = -state.steerAngle * effectiveTurnRate;

  // Straightening damping increases with stability so bikes settle confidently when steering is released.
  const yawLambda =
    targetSteer === 0
      ? turnInertia * (1.15 + (turningStability - 0.8) * 0.6)
      : turnInertia;

  state.yawRate = damp(state.yawRate, targetYawRate, yawLambda, safeDt);

  if (
    Math.abs(state.yawRate) < 0.001 &&
    Math.abs(state.steerAngle) < 0.005 &&
    targetSteer === 0
  ) {
    state.yawRate = 0;
  }

  // Update the actual motorcycle heading.
  state.yaw = wrapAngle(state.yaw + state.yawRate * safeDt);

  // 4. Longitudinal acceleration, coasting momentum, rolling drag, and braking.
  let longitudinalAccelKmh = 0;

  if (input.accelerating && !input.braking) {
    // Punchy low-end pull that tapers smoothly toward top speed.
    const torqueCurve = 1.28 - 0.52 * speedRatio;
    const airDrag = 1.8 + 3.2 * speedRatio * speedRatio;
    longitudinalAccelKmh = acceleration * torqueCurve - airDrag;
  } else if (!input.accelerating && !input.braking) {
    // Heavier bikes retain momentum longer when coasting.
    const coastDrag = (3.4 + 6.4 * speedRatio) / Math.pow(weight, 0.55);
    longitudinalAccelKmh = -coastDrag;
  }

  if (input.braking) {
    const brakePower = braking * (0.9 + 0.2 * speedRatio);
    longitudinalAccelKmh = -brakePower - 2.0 * speedRatio;
  }

  // Gentle cornering speed scrub when carving hard at speed (adds weight without bogging down turns).
  const turnScrub =
    Math.abs(state.yawRate) * speedRatio * 0.85 * (1 / Math.max(0.75, weight));
  longitudinalAccelKmh -= turnScrub;

  const previousSpeedKmh = speedKmh;
  speedKmh = clamp(
    speedKmh + longitudinalAccelKmh * safeDt,
    0,
    maxSpeed
  );

  // Redirect momentum into the NEW heading frame while keeping a subtle, damped outward slip.
  const newForwardX = -Math.sin(state.yaw);
  const newForwardZ = -Math.cos(state.yaw);
  const newRightX = Math.cos(state.yaw);
  const newRightZ = -Math.sin(state.yaw);

  // Project prior world velocity onto the new right axis so inertia gently pushes outward in turns.
  const projectedLateral =
    state.vx * newRightX + state.vz * newRightZ;

  // Target forward speed along the bike's heading (preserves momentum cleanly through curves).
  const nextForwardWorld = clamp(
    speedKmh * SPEED_TO_WORLD,
    0,
    maxSpeedWorld
  );

  // Lateral tire grip: tight at city speeds, slightly looser for lively arcade carving at higher speeds.
  const speedGripFactor = lerp(1.35, 0.82, speedRatio);
  const brakeGripFactor = input.braking ? 0.82 : 1.0;
  const effectiveGrip = lateralGrip * speedGripFactor * brakeGripFactor;

  let lateralSpeedWorld = damp(projectedLateral, 0, effectiveGrip, safeDt);

  // Keep outward slip bounded so arcade turns feel weighty without spinning out.
  const maxSlip = Math.max(0.25, nextForwardWorld * lerp(0.14, 0.22, speedRatio));
  lateralSpeedWorld = clamp(lateralSpeedWorld, -maxSlip, maxSlip);

  // Prevent residual micro-slip once moving straight.
  if (
    Math.abs(lateralSpeedWorld) < 0.002 &&
    Math.abs(state.yawRate) < 0.01
  ) {
    lateralSpeedWorld = 0;
  }

  // Reconstruct world-space velocity from forward and lateral components.
  state.vx =
    newForwardX * nextForwardWorld + newRightX * lateralSpeedWorld;
  state.vz =
    newForwardZ * nextForwardWorld + newRightZ * lateralSpeedWorld;

  // 5. Move and resolve world collisions separately on X and Z (wall sliding!).
  const currentX = state.x;
  const currentZ = state.z;
  const desiredX = currentX + state.vx * safeDt;
  const desiredZ = currentZ + state.vz * safeDt;

  let resolvedX = currentX;
  let resolvedZ = currentZ;

  const blockedX = isPositionBlocked
    ? isPositionBlocked(desiredX, currentZ)
    : false;
  if (!blockedX) {
    resolvedX = desiredX;
  } else {
    state.vx = 0;
  }

  const blockedZ = isPositionBlocked
    ? isPositionBlocked(resolvedX, desiredZ)
    : false;
  if (!blockedZ) {
    resolvedZ = desiredZ;
  } else {
    state.vz = 0;
  }

  const worldCollision = blockedX || blockedZ;
  const hardBlocked =
    worldCollision && resolvedX === currentX && resolvedZ === currentZ;

  state.x = resolvedX;
  state.z = resolvedZ;

  if (hardBlocked) {
    state.vx = damp(state.vx, 0, 12, safeDt);
    state.vz = damp(state.vz, 0, 12, safeDt);
    state.yawRate = damp(state.yawRate, 0, 12, safeDt);
  } else if (worldCollision) {
    // Glancing wall scrape: gently deflect heading along the wall tangent and trim speed softly.
    const tangentYaw =
      blockedX && Math.abs(state.vz) > 0.25
        ? Math.atan2(0, -state.vz)
        : blockedZ && Math.abs(state.vx) > 0.25
          ? Math.atan2(-state.vx, 0)
          : null;

    if (tangentYaw !== null) {
      const glanceDiff = wrapAngle(tangentYaw - state.yaw);
      if (Math.abs(glanceDiff) < 1.15) {
        state.yaw = wrapAngle(
          state.yaw + glanceDiff * (1 - Math.exp(-5.0 * safeDt))
        );
      }
    }

    const scrapeDamp = Math.exp(-1.1 * safeDt);
    state.vx *= scrapeDamp;
    state.vz *= scrapeDamp;
  }

  // Sync final measured forward and lateral speed after collision resolution.
  state.forwardSpeedWorld = Math.max(
    0,
    state.vx * newForwardX + state.vz * newForwardZ
  );
  state.lateralSpeedWorld =
    state.vx * newRightX + state.vz * newRightZ;
  state.speed = clamp(state.forwardSpeedWorld / SPEED_TO_WORLD, 0, maxSpeed);

  // 6. Dynamic visual lean driven by ACTUAL turning behavior (lateral accel = v * yawRate).
  const lateralAccel = state.forwardSpeedWorld * state.yawRate;
  const normalizedTurnLoad = clamp(
    lateralAccel / REFERENCE_LATERAL_ACCEL,
    -1,
    1
  );

  // Negative yawRate (right turn) -> negative leanAngle (tilt right).
  const targetLean = normalizedTurnLoad * leanLimit;
  const returnBoost = Math.abs(targetLean) < Math.abs(state.leanAngle) ? 1.15 : 1.0;

  state.leanAngle = damp(
    state.leanAngle,
    targetLean,
    leanResponse * returnBoost,
    safeDt
  );

  // 7. Subtle weight-transfer pitch (+X lifts nose on accel, -X dips nose on brake).
  const actualAccel = (state.speed - previousSpeedKmh) / safeDt;
  const targetPitch = clamp(
    actualAccel * 0.0018,
    -0.055,
    0.042
  );
  state.pitchAngle = damp(state.pitchAngle, targetPitch, 7.5, safeDt);

  // 8. Visual handlebar angle (right turn -> negative Y rotation).
  const maxHandlebarAngle = lerp(0.36, 0.14, speedRatio);
  const targetHandlebar = -state.steerAngle * maxHandlebarAngle;
  state.handlebarAngle = damp(
    state.handlebarAngle,
    targetHandlebar,
    11,
    safeDt
  );

  return {
    worldCollision,
    hardBlocked,
  };
}
