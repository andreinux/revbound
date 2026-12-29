
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Rider from "./Rider";

function Wheel({ position, radius, wheelRef }) {
  return (
    <group ref={wheelRef} position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, 0.2, 16]} />
        <meshStandardMaterial color="#17191d" roughness={0.95} />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.59, radius * 0.59, 0.215, 12]} />
        <meshStandardMaterial color="#aeb6c0" metalness={0.8} roughness={0.3} />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.24, 12]} />
        <meshStandardMaterial color="#555d68" metalness={0.8} />
      </mesh>

      <mesh position={[0.115, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.4, radius * 0.4, 0.018, 16]} />
        <meshStandardMaterial color="#d0d3d8" metalness={0.85} />
      </mesh>
    </group>
  );
}

function MotorcycleBody({ handlebarRef }) {
  return (
    <>
      <mesh position={[0, 0.88, 0.05]} castShadow>
        <boxGeometry args={[0.22, 0.2, 1.35]} />
        <meshStandardMaterial color="#303740" metalness={0.4} />
      </mesh>

      <mesh position={[0, 1.22, -0.18]} scale={[1, 0.85, 1.2]} castShadow>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial color="#d93636" roughness={0.4} />
      </mesh>

      <mesh position={[0, 1.25, -0.7]} castShadow>
        <boxGeometry args={[0.58, 0.55, 0.35]} />
        <meshStandardMaterial color="#d93636" roughness={0.4} />
      </mesh>

      <mesh position={[0, 0.93, -0.65]} castShadow>
        <boxGeometry args={[0.48, 0.25, 0.3]} />
        <meshStandardMaterial color="#252b33" />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.24, 0.95, 0.25]}>
          <boxGeometry args={[0.12, 0.35, 0.55]} />
          <meshStandardMaterial color="#d93636" />
        </mesh>
      ))}

      <mesh position={[0, 1.15, 0.77]} castShadow>
        <boxGeometry args={[0.48, 0.28, 0.48]} />
        <meshStandardMaterial color="#d93636" />
      </mesh>

      <mesh position={[0, 1.36, 0.43]} castShadow>
        <boxGeometry args={[0.4, 0.16, 0.82]} />
        <meshStandardMaterial color="#17191d" />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.12, 0.94, -0.79]}
          rotation={[0.28, 0, 0]}
        >
          <cylinderGeometry args={[0.045, 0.055, 0.88, 8]} />
          <meshStandardMaterial color="#b9c1cb" metalness={0.8} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.17, 0.77, 0.55]}
          rotation={[0.35, 0, side * 0.12]}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.55, 8]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.8} />
        </mesh>
      ))}

      <group ref={handlebarRef} position={[0, 1.57, -0.72]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.9, 10]} />
          <meshStandardMaterial color="#343a40" metalness={0.7} />
        </mesh>

        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.42, 0, 0]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
        ))}

        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.36, 0.12, 0.05]}>
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.28, 6]} />
              <meshStandardMaterial color="#555d68" metalness={0.8} />
            </mesh>

            <mesh position={[side * 0.02, 0.29, 0]}>
              <sphereGeometry args={[0.11, 10, 8]} />
              <meshStandardMaterial color="#252a31" />
            </mesh>

            <mesh position={[side * 0.02, 0.29, 0.025]}>
              <sphereGeometry args={[0.075, 10, 8]} />
              <meshStandardMaterial color="#9ca3af" metalness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh position={[0, 1.32, -0.9]}>
        <boxGeometry args={[0.32, 0.24, 0.12]} />
        <meshStandardMaterial color="#242a32" />
      </mesh>

      <mesh position={[0, 1.32, -0.97]}>
        <boxGeometry args={[0.24, 0.14, 0.025]} />
        <meshStandardMaterial
          color="#fff4c2"
          emissive="#fff0b0"
          emissiveIntensity={0.7}
        />
      </mesh>

      <mesh position={[0, 1.17, 1.025]}>
        <boxGeometry args={[0.22, 0.1, 0.06]} />
        <meshStandardMaterial color="#ff2525" emissive="#ff0000" />
      </mesh>

      <mesh position={[0.24, 0.72, 0.37]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.07, 0.65, 10]} />
        <meshStandardMaterial color="#858b94" metalness={0.85} />
      </mesh>

      <mesh position={[0.27, 0.73, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.095, 0.12, 0.42, 12]} />
        <meshStandardMaterial color="#555c65" metalness={0.85} />
      </mesh>

      <mesh position={[0.27, 0.73, 1.005]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.035, 12]} />
        <meshStandardMaterial color="#252a30" metalness={0.8} />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.35, 0.67, 0.22]}>
          <boxGeometry args={[0.2, 0.055, 0.12]} />
          <meshStandardMaterial color="#555d68" metalness={0.7} />
        </mesh>
      ))}
    </>
  );
}

export default function Motorcycle({
  bikeRef,
  speedRef,
  firstPerson = false,
}) {
  const frontWheel = useRef();
  const rearWheel = useRef();
  const handlebarRef = useRef();

  useFrame((_, delta) => {
    const speed = speedRef.current;

    if (frontWheel.current) {
      frontWheel.current.rotation.x -= speed * delta * 0.08;
    }

    if (rearWheel.current) {
      rearWheel.current.rotation.x -= speed * delta * 0.08;
    }

    if (handlebarRef.current) {
      const steering = bikeRef.current?.steering ?? 0;

      handlebarRef.current.rotation.y = THREE.MathUtils.damp(
        handlebarRef.current.rotation.y,
        steering * 0.3,
        8,
        delta
      );
    }
  });

  return (
    <group ref={bikeRef}>
      <MotorcycleBody handlebarRef={handlebarRef} />

      <Wheel position={[0, 0.4, -0.85]} radius={0.4} wheelRef={frontWheel} />
      <Wheel position={[0, 0.4, 0.85]} radius={0.42} wheelRef={rearWheel} />

      <Rider firstPerson={firstPerson} />
    </group>
  );
}
