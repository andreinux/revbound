
import * as THREE from "three";

function Segment({ start, end, radius, color }) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(to, from);
  const midpoint = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);

  const rotation = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return (
    <mesh position={midpoint} quaternion={rotation} castShadow>
      <capsuleGeometry args={[radius, direction.length(), 4, 8]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

export default function Rider({ firstPerson = false }) {
  return (
    <group>
      {/* Upper body and head: hidden in POV */}
      {!firstPerson && (
        <>
          <mesh
            position={[0, 1.91, 0.13]}
            rotation={[-0.3, 0, 0]}
            castShadow
          >
            <capsuleGeometry args={[0.23, 0.48, 5, 10]} />
            <meshStandardMaterial color="#202b3b" />
          </mesh>

          <mesh position={[0, 1.9, -0.105]}>
            <boxGeometry args={[0.09, 0.35, 0.025]} />
            <meshStandardMaterial color="#b7bec8" />
          </mesh>

          <mesh position={[0, 2.22, 0.04]}>
            <cylinderGeometry args={[0.075, 0.09, 0.14, 8]} />
            <meshStandardMaterial color="#c68e70" />
          </mesh>

          <mesh position={[0, 2.42, 0.02]} castShadow>
            <sphereGeometry args={[0.24, 12, 10]} />
            <meshStandardMaterial color="#e43d36" metalness={0.15} />
          </mesh>

          <mesh position={[0, 2.34, -0.025]}>
            <boxGeometry args={[0.34, 0.12, 0.31]} />
            <meshStandardMaterial color="#252a32" />
          </mesh>

          <mesh position={[0, 2.43, -0.19]}>
            <boxGeometry args={[0.29, 0.105, 0.035]} />
            <meshStandardMaterial
              color="#172b40"
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
        </>
      )}

      {/* Arms: always visible */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Segment
            start={[side * 0.2, 2.03, 0.02]}
            end={[side * 0.34, 1.78, -0.38]}
            radius={0.095}
            color="#202b3b"
          />

          <Segment
            start={[side * 0.34, 1.78, -0.38]}
            end={[side * 0.42, 1.59, -0.72]}
            radius={0.085}
            color="#202b3b"
          />

          <mesh position={[side * 0.42, 1.57, -0.73]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#17191d" />
          </mesh>

          {/* Legs: hidden in POV */}
          {!firstPerson && (
            <>
              <Segment
                start={[side * 0.15, 1.52, 0.25]}
                end={[side * 0.23, 0.96, -0.04]}
                radius={0.13}
                color="#24272d"
              />

              <Segment
                start={[side * 0.23, 0.96, -0.04]}
                end={[side * 0.28, 0.68, 0.26]}
                radius={0.105}
                color="#24272d"
              />

              <mesh
                position={[side * 0.28, 0.65, 0.16]}
                rotation={[0.2, 0, 0]}
              >
                <boxGeometry args={[0.2, 0.17, 0.32]} />
                <meshStandardMaterial color="#111317" />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}
