
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

import TrafficVehicle from "./TrafficVehicle";
import { TRAFFIC_PATHS } from "./TrafficPaths";
import { TRAFFIC_VEHICLES } from "./trafficData";

const VEHICLE_LENGTHS = {
  car: 4,
  jeepney: 5,
  tricycle: 3,
  motorcycle: 2,
};

function preparePath(points) {
  const segments = [];
  let totalLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];

    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);

    if (length === 0) continue;

    segments.push({
      start,
      dx,
      dz,
      length,
    });

    totalLength += length;
  }

  return { segments, totalLength };
}

function getPathPosition(path, distance) {
  let remaining =
    ((distance % path.totalLength) + path.totalLength) %
    path.totalLength;

  for (const segment of path.segments) {
    if (remaining <= segment.length) {
      const progress = remaining / segment.length;

      return {
        x: segment.start[0] + segment.dx * progress,
        z: segment.start[1] + segment.dz * progress,
        yaw: Math.atan2(-segment.dx, -segment.dz),
      };
    }

    remaining -= segment.length;
  }

  return { x: 0, z: 0, yaw: 0 };
}

export default function TrafficManager({ trafficPositionsRef, pausedRef }) {
  const simulation = useMemo(() => {
    const paths = Object.fromEntries(
      Object.entries(TRAFFIC_PATHS).map(([name, points]) => [
        name,
        preparePath(points),
      ])
    );

    const vehicles = TRAFFIC_VEHICLES.map((vehicle) => {
      const path = paths[vehicle.route];

      const state = {
        ...vehicle,
        distance: vehicle.startDistance,
        currentSpeed: vehicle.speed,
        x: 0,
        z: 0,
        yaw: 0,
        pathLength: path.totalLength,
      };

      const initialPosition = getPathPosition(
        path,
        state.distance
      );

      state.x = initialPosition.x;
      state.z = initialPosition.z;
      state.yaw = initialPosition.yaw;

      return state;
    });

    return { paths, vehicles };
  }, []);

  const vehiclesRef = useRef(simulation.vehicles);

  useFrame((_, delta) => {
    if (pausedRef?.current) return;

    const vehicles = vehiclesRef.current;
    const dt = Math.min(delta, 0.05);

    const previousDistances = vehicles.map(
      (vehicle) => vehicle.distance
    );

    vehicles.forEach((vehicle, index) => {
      let nearestGap = Infinity;

      vehicles.forEach((other, otherIndex) => {
        if (index === otherIndex) return;
        if (vehicle.route !== other.route) return;

        const gap =
          (previousDistances[otherIndex] -
            previousDistances[index] +
            vehicle.pathLength) %
          vehicle.pathLength;

        if (gap > 0.01 && gap < nearestGap) {
          nearestGap = gap;
        }
      });

      const ownLength =
        VEHICLE_LENGTHS[vehicle.type] ?? 4;

      const minimumGap = ownLength + 2;
      const comfortableGap = ownLength + 13;

      let targetSpeed = vehicle.speed;

      if (nearestGap < comfortableGap) {
        const spacing = Math.max(
          0,
          Math.min(
            1,
            (nearestGap - minimumGap) /
              (comfortableGap - minimumGap)
          )
        );

        targetSpeed *= spacing;
      }

      const response =
        targetSpeed < vehicle.currentSpeed ? 5 : 2;

      vehicle.currentSpeed +=
        (targetSpeed - vehicle.currentSpeed) *
        Math.min(1, response * dt);

      vehicle.distance += vehicle.currentSpeed * dt;

      const position = getPathPosition(
        simulation.paths[vehicle.route],
        vehicle.distance
      );

      vehicle.x = position.x;
      vehicle.z = position.z;
      vehicle.yaw = position.yaw;
    });

    // Expose current NPC positions to the player collision system.
    trafficPositionsRef.current = vehicles;
  });

  return (
    <group>
      {simulation.vehicles.map((vehicle) => (
        <TrafficVehicle
          key={vehicle.id}
          vehicle={vehicle}
        />
      ))}
    </group>
  );
}
