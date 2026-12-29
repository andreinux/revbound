import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Motorcycle({ bikeRef, speedRef }) {
  const frontWheel = useRef();
  const rearWheel = useRef();
  const handlebar = useRef();

  useFrame((_, delta) => {
    const speed = speedRef.current;

    if (frontWheel.current) {
      frontWheel.current.rotation.x -= speed * delta * 0.08;
    }

    if (rearWheel.current) {
      rearWheel.current.rotation.x -= speed * delta * 0.08;
    }

    if (handlebar.current) {
      handlebar.current.rotation.y = THREE.MathUtils.damp(
        handlebar.current.rotation.y,
        bikeRef.current.steering * 0.35,
        8,
        delta
      );
    }
  });

  return (
    <group ref={bikeRef}>
      {/* Main frame */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[0.32, 0.35, 1.05]} />
        <meshStandardMaterial color="#20242b" />
      </mesh>

      {/* Fuel tank / body */}
      <mesh position={[0, 1.15, -0.1]}>
        <boxGeometry args={[0.48, 0.38, 0.65]} />
        <meshStandardMaterial color="#e43d36" roughness={0.45} />
      </mesh>

      {/* Seat */}
      <mesh position={[0, 1.25, 0.48]}>
        <boxGeometry args={[0.38, 0.13, 0.62]} />
        <meshStandardMaterial color="#171717" />
      </mesh>

      {/* Rear body */}
      <mesh position={[0, 1.12, 0.85]}>
        <boxGeometry args={[0.42, 0.24, 0.42]} />
        <meshStandardMaterial color="#e43d36" />
      </mesh>

      {/* Front body */}
      <mesh position={[0, 1.15, -0.58]}>
        <boxGeometry args={[0.42, 0.38, 0.3]} />
        <meshStandardMaterial color="#e43d36" />
      </mesh>

      {/* Front fork */}
      <mesh position={[0, 0.8, -0.85]}>
        <boxGeometry args={[0.12, 0.85, 0.12]} />
        <meshStandardMaterial color="#b7bec8" metalness={0.7} />
      </mesh>

      {/* Wheels */}
      <group ref={frontWheel} position={[0, 0.38, -0.85]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.2, 12]} />
          <meshStandardMaterial color="#171717" roughness={0.9} />
        </mesh>

        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.22, 12]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.7} />
        </mesh>
      </group>

      <group ref={rearWheel} position={[0, 0.38, 0.85]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.4, 0.4, 0.23, 12]} />
          <meshStandardMaterial color="#171717" roughness={0.9} />
        </mesh>

        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.25, 12]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.7} />
        </mesh>
      </group>

      {/* Handlebars */}
      <group ref={handlebar} position={[0, 1.5, -0.7]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.85, 8]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      </group>

      {/* Headlight */}
      <mesh position={[0, 1.32, -0.76]}>
        <boxGeometry args={[0.28, 0.2, 0.12]} />
        <meshStandardMaterial
          color="#fff4c2"
          emissive="#fff0b0"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Exhaust muffler */}
      <mesh position={[0.28, 0.65, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.75, 10]} />
        <meshStandardMaterial color="#777e88" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Rear light */}
      <mesh position={[0, 1.13, 1.08]}>
        <boxGeometry args={[0.2, 0.1, 0.08]} />
        <meshStandardMaterial color="#ff2525" emissive="#ff0000" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}