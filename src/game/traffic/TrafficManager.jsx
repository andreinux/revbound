
import TrafficVehicle from "./TrafficVehicle";
import { TRAFFIC_PATHS } from "./TrafficPaths";
import { TRAFFIC_VEHICLES } from "./trafficData";

export default function TrafficManager() {
  return (
    <group>
      {TRAFFIC_VEHICLES.map((vehicle) => {
        const route = TRAFFIC_PATHS[vehicle.route];

        if (!route) return null;

        return (
          <TrafficVehicle
            key={vehicle.id}
            vehicle={vehicle}
            route={route}
          />
        );
      })}
    </group>
  );
}
