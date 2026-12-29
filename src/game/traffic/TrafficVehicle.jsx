
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

function preparePath(points) {
  const segments = [];
  let totalLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];

    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.sqrt(dx * dx + dz * dz);

    if (length === 0) continue;

    segments.push({
      start,
      end,
      dx,
      dz,
      length,
      startDistance: totalLength,
    });

    totalLength += length;
  }

  return { segments, totalLength };
}

function getPathPosition(path, distance) {
  const { segments, totalLength } = path;

  let remaining = ((distance % totalLength) + totalLength) % totalLength;

  for (const segment of segments) {
    if (remaining <= segment.length) {
      const progress = remaining / segment.length;

      const x =
        segment.start[0] + segment.dx * progress;

      const z =
        segment.start[1] + segment.dz * progress;

      const yaw = Math.atan2(-segment.dx, -segment.dz);

      return { x, z, yaw };
    }

    remaining -= segment.length;
  }

  return { x: 0, z: 0, yaw: 0 };
}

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
          <meshStandardMaterial color="#f5e8b2" emissive="#f5e8b2" emissiveIntensity={0.15} />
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
      {/* Motorcycle body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.65, 0.65, 2.1]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Sidecar */}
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

export default function TrafficVehicle({
  vehicle,
  route,
}) {
  const groupRef = useRef();

  const preparedPath = useMemo(
    () => preparePath(route),
    [route]
  );

  const model = useMemo(() => {
    switch (vehicle.type) {
      case "jeepney":
        return <JeepneyModel color={vehicle.color} />;

      case "tricycle":
        return <TricycleModel color={vehicle.color} />;

      case "motorcycle":
        return <MotorcycleModel color={vehicle.color} />;

      default:
        return <CarModel color={vehicle.color} />;
    }
  }, [vehicle.type, vehicle.color]);

  const distanceRef = useRef(vehicle.startDistance);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    distanceRef.current += vehicle.speed * delta;

    const position = getPathPosition(
      preparedPath,
      distanceRef.current
    );

    groupRef.current.position.set(
      position.x,
      0,
      position.z
    );

    groupRef.current.rotation.y = position.yaw;
  });

  return (
    <group ref={groupRef}>
      {model}
    </group>
  );
}
