import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

import TrafficVehicle from "./TrafficVehicle";
import TrafficSignals from "./TrafficSignals";
import { TRAFFIC_PATHS } from "./TrafficPaths";
import { TRAFFIC_VEHICLES } from "./trafficData";
import {
  createInitialTrafficVehicles,
  prepareRoutePath,
  stepTrafficSimulation,
} from "./trafficSimulation";

export default function TrafficManager({
  trafficPositionsRef,
  playerStateRef,
  pausedRef,
}) {
  const simulation = useMemo(() => {
    const paths = Object.fromEntries(
      Object.entries(TRAFFIC_PATHS).map(([name, points]) => [
        name,
        prepareRoutePath(name, points),
      ])
    );

    const vehicles = createInitialTrafficVehicles(paths, TRAFFIC_VEHICLES);

    return { paths, vehicles };
  }, []);

  const vehiclesRef = useRef(simulation.vehicles);
  const signalTimeRef = useRef(0);

  useFrame((_, delta) => {
    if (pausedRef?.current) return;

    const dt = Math.min(delta, 0.05);
    signalTimeRef.current += dt;

    stepTrafficSimulation(
      vehiclesRef.current,
      simulation.paths,
      signalTimeRef.current,
      dt,
      playerStateRef?.current ?? null
    );

    // Expose current NPC positions to the player collision system.
    trafficPositionsRef.current = vehiclesRef.current;
  });

  return (
    <group>
      <TrafficSignals signalTimeRef={signalTimeRef} />

      {simulation.vehicles.map((vehicle) => (
        <TrafficVehicle key={vehicle.id} vehicle={vehicle} />
      ))}
    </group>
  );
}
