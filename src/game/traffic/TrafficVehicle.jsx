import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

function Wheel({ position }) {
  return (
    <mesh position={position} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.32, 0.32, 0.16, 10]} />
      <meshStandardMaterial color="#202020" />
    </mesh>
  );
}

function CarModel({ color }) {
  return (
    <group>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[1.8, 0.65, 3.5]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 1.13, -0.15]} castShadow>
        <boxGeometry args={[1.45, 0.75, 1.85]} />
        <meshStandardMaterial color="#557b91" roughness={0.35} />
      </mesh>

      {[-0.95, 0.95].map((x) =>
        [-1.1, 1.1].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, 0.35, z]} />
        ))
      )}

      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.65, -1.77]}>
          <boxGeometry args={[0.35, 0.2, 0.05]} />
          <meshStandardMaterial color="#f5e8b2" />
        </mesh>
      ))}

      <mesh position={[0, 0.65, 1.77]}>
        <boxGeometry args={[1.1, 0.2, 0.05]} />
        <meshStandardMaterial color="#b52d27" />
      </mesh>
    </group>
  );
}

function JeepneyModel({ color }) {
  return (
    <group>
      <mesh position={[0, 0.95, 0]} castShadow>
        <boxGeometry args={[1.9, 1.3, 4.5]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 1.55, -0.3]}>
        <boxGeometry args={[1.7, 0.5, 1.6]} />
        <meshStandardMaterial color="#5d8293" roughness={0.35} />
      </mesh>

      {[-0.65, 0.65].map((x) =>
        [-1.35, 1.35].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, 0.35, z]} />
        ))
      )}

      <mesh position={[0, 0.5, -2.28]}>
        <boxGeometry args={[1.2, 0.2, 0.05]} />
        <meshStandardMaterial color="#f7e6b0" />
      </mesh>
    </group>
  );
}

function TricycleModel({ color }) {
  return (
    <group>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.65, 0.65, 2.1]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0.85, 0.65, 0.25]} castShadow>
        <boxGeometry args={[1, 0.85, 1.6]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <Wheel position={[0, 0.35, -0.75]} />
      <Wheel position={[0, 0.35, 0.85]} />
      <Wheel position={[1.15, 0.35, 0.85]} />
    </group>
  );
}

function MotorcycleModel({ color }) {
  return (
    <group>
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[0.55, 0.65, 1.65]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 1.05, -0.15]}>
        <boxGeometry args={[0.5, 0.35, 0.65]} />
        <meshStandardMaterial color="#292929" />
      </mesh>

      <mesh position={[0, 0.65, -0.85]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.16, 10]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      <mesh position={[0, 0.65, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.16, 10]} />
        <meshStandardMaterial color="#202020" />
      </mesh>
    </group>
  );
}

function BusModel({ color }) {
  return (
    <group>
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[2.3, 2.0, 7.6]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 1.85, -3.82]}>
        <boxGeometry args={[2.0, 0.8, 0.06]} />
        <meshStandardMaterial color="#4e7488" roughness={0.3} />
      </mesh>

      {[-1.0, 1.0].map((x) =>
        [-2.4, 2.4].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, 0.4, z]} />
        ))
      )}
    </group>
  );
}

export default function TrafficVehicle({ vehicle }) {
  const groupRef = useRef();

  useFrame(() => {
    if (!groupRef.current) return;

    groupRef.current.rotation.order = "YXZ";
    groupRef.current.position.set(vehicle.x, 0, vehicle.z);
    groupRef.current.rotation.y = vehicle.yaw;
    groupRef.current.rotation.z = vehicle.leanAngle ?? 0;
  });

  let model;

  switch (vehicle.type) {
    case "jeepney":
      model = <JeepneyModel color={vehicle.color} />;
      break;

    case "tricycle":
      model = <TricycleModel color={vehicle.color} />;
      break;

    case "motorcycle":
      model = <MotorcycleModel color={vehicle.color} />;
      break;

    case "bus":
      model = <BusModel color={vehicle.color} />;
      break;

    default:
      model = <CarModel color={vehicle.color} />;
  }

  return <group ref={groupRef}>{model}</group>;
}
