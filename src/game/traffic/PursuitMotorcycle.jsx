import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

function Wheel({ position }) {
  return (
    <mesh
      position={position}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
    >
      <cylinderGeometry args={[0.38, 0.38, 0.18, 12]} />
      <meshStandardMaterial color="#151515" roughness={0.9} />
    </mesh>
  );
}

export default function PursuitMotorcycle({ pursuitRef, pausedRef }) {
  const groupRef = useRef();
  const beaconRef = useRef();
  const lightTimerRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const pursuit = pursuitRef.current;
    groupRef.current.visible = pursuit.active;

    if (!pursuit.active || pausedRef?.current) return;

    groupRef.current.position.set(
      pursuit.x,
      0,
      pursuit.z
    );

    groupRef.current.rotation.y = pursuit.yaw;

    lightTimerRef.current += delta;

    if (beaconRef.current) {
      const flash = Math.floor(lightTimerRef.current * 5) % 2;
      beaconRef.current.children[0].visible = flash === 0;
      beaconRef.current.children[1].visible = flash === 1;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Rear wheel */}
      <Wheel position={[0, 0.38, 0.9]} />

      {/* Front wheel */}
      <Wheel position={[0, 0.38, -0.9]} />

      {/* Main frame and body */}
      <mesh position={[0, 0.78, 0.05]} castShadow>
        <boxGeometry args={[0.72, 0.58, 1.55]} />
        <meshStandardMaterial
          color="#e7e9ed"
          metalness={0.25}
          roughness={0.55}
        />
      </mesh>

      <mesh position={[0, 1.08, -0.35]} castShadow>
        <boxGeometry args={[0.78, 0.48, 0.7]} />
        <meshStandardMaterial
          color="#253a56"
          metalness={0.2}
          roughness={0.45}
        />
      </mesh>

      {/* Front fairing */}
      <mesh position={[0, 0.95, -0.82]} castShadow>
        <boxGeometry args={[0.8, 0.65, 0.35]} />
        <meshStandardMaterial color="#e7e9ed" />
      </mesh>

      {/* Windshield */}
      <mesh
        position={[0, 1.42, -0.75]}
        rotation={[0.16, 0, 0]}
      >
        <boxGeometry args={[0.55, 0.5, 0.08]} />
        <meshStandardMaterial
          color="#344d60"
          transparent
          opacity={0.72}
          roughness={0.2}
        />
      </mesh>

      {/* Handlebar */}
      <mesh
        position={[0, 1.18, -0.7]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.045, 0.045, 1.05, 8]} />
        <meshStandardMaterial color="#202020" />
      </mesh>

      {/* Seat */}
      <mesh position={[0, 1.12, 0.35]}>
        <boxGeometry args={[0.48, 0.16, 0.7]} />
        <meshStandardMaterial color="#17191c" />
      </mesh>

      {/* Fictional signal lights; no real-world logos or markings. */}
      <group ref={beaconRef} position={[0, 1.78, 0.08]}>
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.16]} />
          <meshStandardMaterial
            color="#2878ff"
            emissive="#174bba"
            emissiveIntensity={2}
          />
        </mesh>

        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.16]} />
          <meshStandardMaterial
            color="#ff3737"
            emissive="#a81818"
            emissiveIntensity={2}
          />
        </mesh>
      </group>

      {/* Rear light */}
      <mesh position={[0, 0.82, 0.84]}>
        <boxGeometry args={[0.28, 0.12, 0.08]} />
        <meshStandardMaterial
          color="#e23a32"
          emissive="#8f1712"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}
