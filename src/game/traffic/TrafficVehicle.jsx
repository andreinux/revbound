import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const GLASS = "#6b9bb5";
const HEAD = "#f5e8b2";
const TAIL = "#b52d27";
const WHEEL_R = 0.3;

function Wheel({ position, radius = WHEEL_R, width = 0.18 }) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, width, 12]} />
        <meshStandardMaterial color="#202020" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.55, radius * 0.55, width + 0.02, 8]} />
        <meshStandardMaterial color="#8a8a8a" />
      </mesh>
    </group>
  );
}

function Box({ args, position, color, ...rest }) {
  return (
    <mesh position={position} castShadow receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} {...rest} />
    </mesh>
  );
}

function CarModel({ color }) {
  return (
    <group>
      <Box args={[1.75, 0.55, 3.6]} position={[0, 0.5, 0]} color={color} />
      <Box args={[1.4, 0.55, 1.9]} position={[0, 1.0, -0.15]} color={GLASS} roughness={0.2} metalness={0.1} />
      <Box args={[1.5, 0.08, 2.0]} position={[0, 0.78, -0.15]} color={color} />
      {[-0.88, 0.88].map((x) =>
        [-1.15, 1.15].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, WHEEL_R, z]} />
        ))
      )}
      {[-0.5, 0.5].map((x) => (
        <Box key={x} args={[0.3, 0.15, 0.05]} position={[x, 0.5, -1.82]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
      ))}
      <Box args={[1.1, 0.15, 0.05]} position={[0, 0.5, 1.82]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
      <Box args={[0.12, 0.12, 0.08]} position={[-0.95, 0.7, -0.9]} color="#111" />
      <Box args={[0.12, 0.12, 0.08]} position={[0.95, 0.7, -0.9]} color="#111" />
    </group>
  );
}

function JeepneyModel({ color }) {
  return (
    <group>
      <Box args={[1.85, 0.9, 4.6]} position={[0, 0.75, 0]} color={color} />
      <Box args={[1.7, 0.7, 2.6]} position={[0, 1.55, 0.3]} color="#f2e9d8" />
      <Box args={[1.7, 0.4, 1.4]} position={[0, 1.4, -1.6]} color="#3b6b8a" />
      {[-0.85, 0.85].map((x) =>
        [-1.5, 1.5].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, WHEEL_R, z]} />
        ))
      )}
      <Box args={[1.6, 0.15, 0.05]} position={[0, 0.7, -2.32]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
      <Box args={[1.6, 0.15, 0.05]} position={[0, 0.7, 2.32]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
      <Box args={[1.85, 0.15, 0.3]} position={[0, 0.3, 2.2]} color="#c9a227" />
      <Box args={[0.6, 0.5, 0.05]} position={[0, 1.2, -2.32]} color={GLASS} />
    </group>
  );
}

function TricycleModel({ color }) {
  return (
    <group>
      <Box args={[0.55, 0.5, 1.9]} position={[0, 0.6, -0.2]} color={color} />
      <Box args={[0.5, 0.3, 0.6]} position={[0, 0.95, -0.35]} color="#292929" />
      <Box args={[0.95, 0.85, 1.5]} position={[0.85, 0.7, 0.15]} color={color} />
      <Box args={[0.9, 0.3, 0.9]} position={[0.85, 1.2, -0.05]} color="#3b6b8a" opacity={0.7} transparent />
      <Box args={[0.95, 0.12, 0.05]} position={[0.85, 0.7, -0.62]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
      <Box args={[0.95, 0.12, 0.05]} position={[0.85, 0.7, 0.92]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
      <Wheel position={[0, WHEEL_R, -0.9]} />
      <Wheel position={[0, WHEEL_R, 0.6]} />
      <Wheel position={[1.15, WHEEL_R, 0.6]} />
    </group>
  );
}

function EtrikeModel({ color }) {
  return (
    <group>
      <Box args={[1.1, 1.4, 2.6]} position={[0, 1.0, 0]} color={color} />
      <Box args={[1.0, 0.5, 1.2]} position={[0, 1.85, -0.3]} color="#3b6b8a" />
      <Box args={[0.9, 0.6, 0.05]} position={[0, 1.3, -1.32]} color={GLASS} />
      <Box args={[0.4, 0.4, 0.05]} position={[-0.3, 1.0, -1.32]} color={GLASS} />
      <Box args={[0.4, 0.4, 0.05]} position={[0.3, 1.0, -1.32]} color={GLASS} />
      <Wheel position={[-0.45, WHEEL_R, -0.9]} />
      <Wheel position={[0.45, WHEEL_R, -0.9]} />
      <Wheel position={[-0.45, WHEEL_R, 0.9]} />
      <Wheel position={[0.45, WHEEL_R, 0.9]} />
      <Box args={[0.9, 0.12, 0.05]} position={[0, 0.9, -1.32]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
      <Box args={[0.9, 0.12, 0.05]} position={[0, 0.9, 1.32]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
    </group>
  );
}

function MotorcycleModel({ color }) {
  return (
    <group>
    <Box args={[0.2, 0.45, 1.1]} position={[0, 0.7, 0]} color={color} />
    <Box args={[0.4, 0.25, 0.6]} position={[0, 0.95, -0.1]} color="#292929" />
    <Box args={[0.18, 0.12, 0.05]} position={[0, 0.85, -0.6]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
    <Box args={[0.18, 0.12, 0.05]} position={[0, 0.85, 0.55]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
    <Wheel position={[0, WHEEL_R, -0.55]} radius={0.28} />
    <Wheel position={[0, WHEEL_R, 0.5]} radius={0.28} />
    <Box args={[0.08, 0.08, 0.5]} position={[0.18, 0.6, 0.35]} color="#555" />
  </group>
  );
}

function BusModel({ color }) {
  return (
    <group>
      <Box args={[2.35, 1.9, 7.8]} position={[0, 1.25, 0]} color={color} />
      <Box args={[2.2, 0.6, 6.0]} position={[0, 1.95, 0.2]} color={GLASS} opacity={0.6} transparent />
      <Box args={[2.35, 0.15, 0.05]} position={[0, 1.0, -3.92]} color={HEAD} emissive={HEAD} emissiveIntensity={0.4} />
      <Box args={[2.35, 0.15, 0.05]} position={[0, 1.0, 3.92]} color={TAIL} emissive={TAIL} emissiveIntensity={0.4} />
      {[-1.05, 1.05].map((x) =>
        [-2.5, 0, 2.5].map((z) => (
          <Wheel key={`${x}-${z}`} position={[x, WHEEL_R, z]} radius={0.42} width={0.22} />
        ))
      )}
      <Box args={[2.35, 0.2, 0.3]} position={[0, 0.3, 3.8]} color="#555" />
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
    case "etrike":
      model = <EtrikeModel color={vehicle.color} />;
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
