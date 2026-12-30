import {
  INTERSECTIONS,
  SIGNAL_TIMING,
  VEHICLE_PROFILES,
} from "./trafficData.js";

const SIGNAL_CYCLE_DURATION =
  SIGNAL_TIMING.nsGreen +
  SIGNAL_TIMING.nsYellow +
  SIGNAL_TIMING.allRedAfterNs +
  SIGNAL_TIMING.ewGreen +
  SIGNAL_TIMING.ewYellow +
  SIGNAL_TIMING.allRedAfterEw;

const DEFAULT_CORNER_RADIUS = 6.5;
const HIGHWAY_CORNER_RADIUS = 3.8;
const CURVE_STEPS = 12;
const PLAYER_RADIUS = 0.95;

export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeDistance(distance, totalLength) {
  return ((distance % totalLength) + totalLength) % totalLength;
}

function signedForwardDelta(fromDistance, toDistance, totalLength) {
  let delta = normalizeDistance(toDistance - fromDistance, totalLength);
  if (delta > totalLength * 0.5) {
    delta -= totalLength;
  }
  return delta;
}

/**
 * Computes conflict-free signal state ("green" | "yellow" | "red") for an intersection axis.
 * North-South ("ns") and East-West ("ew") never hold green/yellow simultaneously.
 */
export function getIntersectionSignals(intersection, time) {
  const phase =
    (((time + (intersection.phaseOffset ?? 0)) % SIGNAL_CYCLE_DURATION) +
      SIGNAL_CYCLE_DURATION) %
    SIGNAL_CYCLE_DURATION;

  const t1 = SIGNAL_TIMING.nsGreen;
  const t2 = t1 + SIGNAL_TIMING.nsYellow;
  const t3 = t2 + SIGNAL_TIMING.allRedAfterNs;
  const t4 = t3 + SIGNAL_TIMING.ewGreen;
  const t5 = t4 + SIGNAL_TIMING.ewYellow;

  if (phase < t1) return { ns: "green", ew: "red" };
  if (phase < t2) return { ns: "yellow", ew: "red" };
  if (phase < t3) return { ns: "red", ew: "red" };
  if (phase < t4) return { ns: "red", ew: "green" };
  if (phase < t5) return { ns: "red", ew: "yellow" };
  return { ns: "red", ew: "red" };
}

/**
 * Builds a smooth closed route with quadratic Bézier fillets at every corner
 * so NPC vehicles naturally arc through left/right turns without snapping.
 */
export function prepareRoutePath(routeName, points) {
  // Remove duplicate closing point if present.
  const vertices =
    points.length > 2 &&
    Math.hypot(
      points[0][0] - points[points.length - 1][0],
      points[0][1] - points[points.length - 1][1]
    ) < 0.01
      ? points.slice(0, -1)
      : points.slice();

  const maxCornerRadius =
    routeName === "highway" ? HIGHWAY_CORNER_RADIUS : DEFAULT_CORNER_RADIUS;

  const rawPoints = [];
  const count = vertices.length;

  for (let i = 0; i < count; i++) {
    const prev = vertices[(i - 1 + count) % count];
    const curr = vertices[i];
    const next = vertices[(i + 1) % count];

    const inDx = curr[0] - prev[0];
    const inDz = curr[1] - prev[1];
    const inLen = Math.hypot(inDx, inDz);

    const outDx = next[0] - curr[0];
    const outDz = next[1] - curr[1];
    const outLen = Math.hypot(outDx, outDz);

    if (inLen < 0.001 || outLen < 0.001) continue;

    const inUx = inDx / inLen;
    const inUz = inDz / inLen;
    const outUx = outDx / outLen;
    const outUz = outDz / outLen;

    const dot = clamp(inUx * outUx + inUz * outUz, -1, 1);
    const turnAngle = Math.acos(dot);

    // Nearly straight vertex: keep as-is.
    if (turnAngle < 0.12) {
      rawPoints.push([curr[0], curr[1]]);
      continue;
    }

    // Clamp fillet radius so tight U-turns (e.g. highway ends) never self-overlap.
    const radius = Math.min(maxCornerRadius, inLen * 0.44, outLen * 0.44);
    const startX = curr[0] - inUx * radius;
    const startZ = curr[1] - inUz * radius;
    const endX = curr[0] + outUx * radius;
    const endZ = curr[1] + outUz * radius;

    for (let step = 0; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS;
      const omt = 1 - t;
      const px = omt * omt * startX + 2 * omt * t * curr[0] + t * t * endX;
      const pz = omt * omt * startZ + 2 * omt * t * curr[1] + t * t * endZ;
      rawPoints.push([px, pz]);
    }
  }

  // Build segments (subdivided to <= 4m so long avenues cleanly register every intersection box).
  const MAX_SEGMENT_LENGTH = 4.0;
  const segments = [];
  let totalLength = 0;

  for (let i = 0; i < rawPoints.length; i++) {
    const start = rawPoints[i];
    const end = rawPoints[(i + 1) % rawPoints.length];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);

    if (length < 0.001) continue;

    const pieces = Math.max(1, Math.ceil(length / MAX_SEGMENT_LENGTH));
    const stepDx = dx / pieces;
    const stepDz = dz / pieces;
    const stepLen = length / pieces;
    const dirX = dx / length;
    const dirZ = dz / length;
    const yaw = Math.atan2(-dx, -dz);

    for (let p = 0; p < pieces; p++) {
      const sx = start[0] + stepDx * p;
      const sz = start[1] + stepDz * p;
      segments.push({
        startX: sx,
        startZ: sz,
        endX: sx + stepDx,
        endZ: sz + stepDz,
        dx: stepDx,
        dz: stepDz,
        dirX,
        dirZ,
        length: stepLen,
        startDist: totalLength,
        endDist: totalLength + stepLen,
        yaw,
        curvature: 0,
      });

      totalLength += stepLen;
    }
  }

  // Measure local turning curvature per segment so vehicles slow smoothly for turns.
  for (let i = 0; i < segments.length; i++) {
    const prev = segments[(i - 1 + segments.length) % segments.length];
    const curr = segments[i];
    const next = segments[(i + 1) % segments.length];
    const dYawPrev = Math.abs(wrapAngle(curr.yaw - prev.yaw));
    const dYawNext = Math.abs(wrapAngle(next.yaw - curr.yaw));
    const span = Math.max(1.0, (prev.length + curr.length + next.length) * 0.5);
    curr.curvature = (dYawPrev + dYawNext) / span;
  }

  // Precompute signalized intersection entry (stop-line) markers along this route.
  const intersectionStops = buildIntersectionStops(
    routeName,
    segments,
    totalLength
  );

  return {
    name: routeName,
    segments,
    totalLength,
    intersectionStops,
  };
}

function isInsideIntersectionBox(x, z, intersection) {
  return (
    Math.abs(x - intersection.x) <= intersection.halfWidth &&
    Math.abs(z - intersection.z) <= intersection.halfDepth
  );
}

function buildIntersectionStops(routeName, segments, totalLength) {
  if (routeName === "highway") return [];

  const stops = [];

  for (const intersection of INTERSECTIONS) {
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const prev = segments[(i - 1 + segments.length) % segments.length];

      const wasInside = isInsideIntersectionBox(
        prev.startX,
        prev.startZ,
        intersection
      );
      const isEntering =
        !wasInside &&
        !isInsideIntersectionBox(seg.startX, seg.startZ, intersection) &&
        isInsideIntersectionBox(seg.endX, seg.endZ, intersection);

      if (!isEntering) continue;

      // Classify approach axis from incoming segment heading.
      const axis =
        Math.abs(seg.dirZ) >= Math.abs(seg.dirX) ? "ns" : "ew";

      // Approximate exit distance where vehicle leaves the intersection box.
      let exitDistance = seg.endDist;
      for (let step = 1; step < segments.length; step++) {
        const probe = segments[(i + step) % segments.length];
        if (!isInsideIntersectionBox(probe.endX, probe.endZ, intersection)) {
          exitDistance = probe.endDist;
          break;
        }
      }

      // Guard against duplicate detections for the same crossing.
      const stopDistance = normalizeDistance(seg.endDist - 0.8, totalLength);
      const alreadyAdded = stops.some(
        (existing) =>
          existing.intersectionId === intersection.id &&
          Math.abs(
            signedForwardDelta(existing.stopDistance, stopDistance, totalLength)
          ) < 8
      );

      if (!alreadyAdded) {
        stops.push({
          intersectionId: intersection.id,
          axis,
          stopDistance,
          exitDistance,
        });
      }
    }
  }

  return stops;
}

export function sampleRoute(path, distance) {
  const s = normalizeDistance(distance, path.totalLength);
  const segs = path.segments;

  // Binary search for fast segment lookup.
  let low = 0;
  let high = segs.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (segs[mid].endDist < s) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }

  const seg = segs[low];
  const progress =
    seg.length > 0 ? clamp((s - seg.startDist) / seg.length, 0, 1) : 0;

  return {
    x: seg.startX + seg.dx * progress,
    z: seg.startZ + seg.dz * progress,
    dirX: seg.dirX,
    dirZ: seg.dirZ,
    yaw: seg.yaw,
    curvature: seg.curvature,
  };
}

/**
 * Checks whether a point/radius obstacle lies in a vehicle's forward corridor along its route.
 * Returns the bumper-to-bumper gap (meters) if blocking, or Infinity otherwise.
 */
function getCorridorObstacleGap(
  path,
  vehicle,
  profile,
  obsX,
  obsZ,
  obsHalfWidth,
  obsHalfLength,
  maxLookAhead
) {
  const halfLen = profile.length * 0.5;
  const halfWid = profile.width * 0.5;
  const obsRadius = Math.max(obsHalfWidth, obsHalfLength * 0.65);

  const sampleStep = 3.0;
  const lateralThreshold = halfWid + obsRadius + 0.5;

  // Sample upcoming points along the route corridor (respects curved turns!).
  for (let probe = 2.0; probe <= maxLookAhead; probe += sampleStep) {
    const pt = sampleRoute(path, vehicle.distance + probe);
    const dx = obsX - pt.x;
    const dz = obsZ - pt.z;

    // Quick bounding distance skip.
    const distSq = dx * dx + dz * dz;
    const maxCheck = lateralThreshold + sampleStep;
    if (distSq > maxCheck * maxCheck) continue;

    // Project obstacle offset relative to the route tangent at this sample.
    const along = dx * pt.dirX + dz * pt.dirZ;
    const rightX = -pt.dirZ;
    const rightZ = pt.dirX;
    const lateral = Math.abs(dx * rightX + dz * rightZ);

    if (
      Math.abs(along) <= sampleStep * 0.75 + obsHalfLength &&
      lateral <= lateralThreshold
    ) {
      return Math.max(0, probe + along - halfLen - obsHalfLength);
    }
  }

  return Infinity;
}

export function createInitialTrafficVehicles(paths, vehicleDefinitions) {
  return vehicleDefinitions.map((vehicle, index) => {
    const path = paths[vehicle.route];
    const profile = VEHICLE_PROFILES[vehicle.type] ?? VEHICLE_PROFILES.car;
    const startDist = normalizeDistance(vehicle.startDistance, path.totalLength);
    const sample = sampleRoute(path, startDist);

    return {
      ...vehicle,
      index,
      profile,
      distance: startDist,
      currentSpeed: vehicle.speed,
      x: sample.x,
      z: sample.z,
      yaw: sample.yaw,
      dirX: sample.dirX,
      dirZ: sample.dirZ,
      leanAngle: 0,
      pathLength: path.totalLength,
      waitingAtSignal: false,
      yieldingToObstacle: false,
    };
  });
}

/**
 * Advances all NPC vehicles by one frame-rate-independent step:
 *  - Smooth rounded curve turning with per-vehicle turn speed & yaw rate
 *  - Traffic signal obeying (red stops, yellow prepares to stop or clears safely)
 *  - Same-route bumper-to-bumper following
 *  - Cross-route intersection yielding (prevents overlapping in intersections)
 *  - Player motorcycle avoidance (simple forward-corridor yield without touching player physics)
 */
export function stepTrafficSimulation(
  vehicles,
  paths,
  signalTime,
  dt,
  playerState = null
) {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  if (safeDt === 0) return;

  // Snapshot intersection signal states once per frame.
  const signalsById = {};
  for (const intersection of INTERSECTIONS) {
    signalsById[intersection.id] = getIntersectionSignals(
      intersection,
      signalTime
    );
  }

  // Snapshot current positions/distances so update order never biases spacing.
  const snapshot = vehicles.map((v) => ({
    index: v.index,
    route: v.route,
    distance: v.distance,
    speed: v.currentSpeed,
    x: v.x,
    z: v.z,
    halfLen: v.profile.length * 0.5,
    halfWid: v.profile.width * 0.5,
  }));

  for (let i = 0; i < vehicles.length; i++) {
    const vehicle = vehicles[i];
    const path = paths[vehicle.route];
    const profile = vehicle.profile;
    const halfLen = profile.length * 0.5;
    const cruiseSpeed = vehicle.speed;

    let targetSpeed = cruiseSpeed;
    let waitingAtSignal = false;
    let yieldingToObstacle = false;

    // 1. Slow smoothly when approaching or traversing a turn curve.
    let maxUpcomingCurvature = 0;
    for (let look = 0; look <= 14; look += 3.5) {
      const sample = sampleRoute(path, vehicle.distance + look);
      if (sample.curvature > maxUpcomingCurvature) {
        maxUpcomingCurvature = sample.curvature;
      }
    }
    if (maxUpcomingCurvature > 0.04) {
      const turnBlend = clamp((maxUpcomingCurvature - 0.04) / 0.14, 0, 1);
      const turnCap =
        cruiseSpeed * (1 - turnBlend * (1 - profile.turnSpeedFactor));
      targetSpeed = Math.min(targetSpeed, turnCap);
    }

    // 2. Traffic signals at major Naga City intersections.
    const stoppingDist =
      (vehicle.currentSpeed * vehicle.currentSpeed) /
        (2 * Math.max(profile.deceleration, 4.0)) +
      2.5;

    for (const stop of path.intersectionStops) {
      const distToStop =
        signedForwardDelta(vehicle.distance, stop.stopDistance, path.totalLength) -
        halfLen;

      // Already passed stop line or inside intersection box: keep clearing safely.
      if (distToStop < -0.6) continue;
      if (distToStop > 34) continue;

      const signal = signalsById[stop.intersectionId]?.[stop.axis] ?? "green";

      if (signal === "red") {
        waitingAtSignal = true;
        const brakingZone = Math.max(16, stoppingDist + 8);
        if (distToStop <= 1.2) {
          targetSpeed = 0;
        } else if (distToStop < brakingZone) {
          const factor = clamp((distToStop - 1.2) / (brakingZone - 1.2), 0, 1);
          targetSpeed = Math.min(targetSpeed, cruiseSpeed * factor * factor);
        }
      } else if (signal === "yellow") {
        // Prepare to stop if comfortably able to brake; otherwise finish crossing smoothly.
        if (distToStop > Math.max(4.5, stoppingDist * 0.65)) {
          waitingAtSignal = true;
          const brakingZone = Math.max(18, stoppingDist + 10);
          const factor = clamp((distToStop - 1.2) / (brakingZone - 1.2), 0, 1);
          targetSpeed = Math.min(targetSpeed, cruiseSpeed * factor * factor);
        }
      }
    }

    // 3. Same-route bumper-to-bumper following with leader speed matching.
    let nearestSameGap = Infinity;
    let leaderSpeed = cruiseSpeed;

    for (let j = 0; j < snapshot.length; j++) {
      if (i === j) continue;
      const other = snapshot[j];
      if (other.route !== vehicle.route) continue;

      const centerGap = normalizeDistance(
        other.distance - vehicle.distance,
        path.totalLength
      );
      if (centerGap < 0.01) continue;

      const bumperGap = Math.max(0, centerGap - halfLen - other.halfLen);
      if (bumperGap < nearestSameGap) {
        nearestSameGap = bumperGap;
        leaderSpeed = other.speed;
      }
    }

    if (nearestSameGap < profile.comfortGap) {
      yieldingToObstacle = true;
      if (nearestSameGap <= profile.minGap) {
        targetSpeed = 0;
      } else {
        const spacing = clamp(
          (nearestSameGap - profile.minGap) /
            (profile.comfortGap - profile.minGap),
          0,
          1
        );
        const followCap = Math.min(
          cruiseSpeed * spacing,
          leaderSpeed + cruiseSpeed * spacing * 0.45
        );
        targetSpeed = Math.min(targetSpeed, followCap);
      }
    }

    // 4. Cross-route intersection occupancy & forward-corridor yielding.
    const crossLookAhead = Math.min(20, Math.max(10, stoppingDist + halfLen + 6));
    for (let j = 0; j < snapshot.length; j++) {
      if (i === j) continue;
      const other = snapshot[j];
      if (other.route === vehicle.route) continue;

      // Fast skip if far away.
      const roughDistSq =
        (other.x - vehicle.x) * (other.x - vehicle.x) +
        (other.z - vehicle.z) * (other.z - vehicle.z);
      if (roughDistSq > (crossLookAhead + 8) * (crossLookAhead + 8)) continue;

      const gap = getCorridorObstacleGap(
        path,
        vehicle,
        profile,
        other.x,
        other.z,
        other.halfWid,
        other.halfLen,
        crossLookAhead
      );

      if (gap < Infinity) {
        // Deadlock tie-breaker: if both vehicles are nearly stopped, let the lower index proceed.
        const bothStopped =
          vehicle.currentSpeed < 0.6 && other.speed < 0.6 && gap > 2.0;
        if (bothStopped && vehicle.index < other.index) continue;

        yieldingToObstacle = true;
        if (gap <= profile.minGap) {
          targetSpeed = 0;
        } else {
          const factor = clamp((gap - profile.minGap) / 10, 0, 1);
          targetSpeed = Math.min(targetSpeed, cruiseSpeed * factor);
        }
      }
    }

    // 5. Simple, predictable player motorcycle avoidance.
    if (playerState && Number.isFinite(playerState.x) && Number.isFinite(playerState.z)) {
      const playerLookAhead = Math.min(22, Math.max(12, stoppingDist + halfLen + 7));
      const pdx = playerState.x - vehicle.x;
      const pdz = playerState.z - vehicle.z;
      if (pdx * pdx + pdz * pdz < (playerLookAhead + 6) * (playerLookAhead + 6)) {
        const playerGap = getCorridorObstacleGap(
          path,
          vehicle,
          profile,
          playerState.x,
          playerState.z,
          PLAYER_RADIUS,
          PLAYER_RADIUS,
          playerLookAhead
        );

        if (playerGap < Infinity) {
          yieldingToObstacle = true;
          const playerStopGap = profile.minGap + 1.0;
          if (playerGap <= playerStopGap) {
            targetSpeed = 0;
          } else {
            const factor = clamp((playerGap - playerStopGap) / 9.5, 0, 1);
            targetSpeed = Math.min(targetSpeed, cruiseSpeed * factor);
          }
        }
      }
    }

    // 6. Rate-limited acceleration and braking (no sudden surges or snaps).
    const speedDelta = targetSpeed - vehicle.currentSpeed;
    if (speedDelta > 0) {
      vehicle.currentSpeed += Math.min(speedDelta, profile.acceleration * safeDt);
    } else {
      vehicle.currentSpeed += Math.max(speedDelta, -profile.deceleration * safeDt);
    }
    vehicle.currentSpeed = clamp(vehicle.currentSpeed, 0, cruiseSpeed);

    // 7. Advance along rounded route curve and smoothly align heading yaw.
    vehicle.distance = normalizeDistance(
      vehicle.distance + vehicle.currentSpeed * safeDt,
      path.totalLength
    );

    const pos = sampleRoute(path, vehicle.distance);
    vehicle.x = pos.x;
    vehicle.z = pos.z;
    vehicle.dirX = pos.dirX;
    vehicle.dirZ = pos.dirZ;

    const prevYaw = vehicle.yaw;
    const yawDiff = wrapAngle(pos.yaw - prevYaw);
    const maxYawStep = profile.yawRate * safeDt;
    vehicle.yaw = wrapAngle(prevYaw + clamp(yawDiff, -maxYawStep, maxYawStep));

    // Subtle visual lean for NPC motorcycles when carving corners.
    if (vehicle.type === "motorcycle") {
      const actualYawRate = wrapAngle(vehicle.yaw - prevYaw) / safeDt;
      const targetLean = clamp(
        actualYawRate * vehicle.currentSpeed * 0.028,
        -0.38,
        0.38
      );
      vehicle.leanAngle +=
        (targetLean - vehicle.leanAngle) * (1 - Math.exp(-8 * safeDt));
    } else {
      vehicle.leanAngle = 0;
    }

    vehicle.waitingAtSignal = waitingAtSignal;
    vehicle.yieldingToObstacle = yieldingToObstacle;
  }
}
