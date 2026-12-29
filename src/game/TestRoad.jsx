
export default function TestRoad() {
  const roadLength = 10000;

  return (
    <group>
      {/* Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, roadLength]} />
        <meshStandardMaterial color="#56804b" />
      </mesh>

      {/* Asphalt */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[10, roadLength]} />
        <meshStandardMaterial color="#34383d" roughness={0.95} />
      </mesh>

      {/* Road edges */}
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 0.015, 0]}>
          <boxGeometry args={[0.12, 0.025, roadLength]} />
          <meshStandardMaterial color="#e5e5e5" />
        </mesh>
      ))}

      {/* Center dashed line */}
      {Array.from({ length: 1000 }, (_, i) => (
        <mesh key={i} position={[0, 0.02, 4950 - i * 10]}>
          <boxGeometry args={[0.12, 0.025, 5]} />
          <meshStandardMaterial color="#f5d65c" />
        </mesh>
      ))}

      {/* Roadside trees */}
      {Array.from({ length: 250 }, (_, i) => {
        const z = -4900 + i * 20;

        return [-1, 1].map((side) => (
          <group key={`${i}-${side}`} position={[side * 9, 0, z]}>
            <mesh position={[0, 1, 0]}>
              <cylinderGeometry args={[0.15, 0.22, 2, 6]} />
              <meshStandardMaterial color="#755034" />
            </mesh>

            <mesh position={[0, 2.5, 0]}>
              <coneGeometry args={[1.1, 2.5, 7]} />
              <meshStandardMaterial color="#277544" />
            </mesh>
          </group>
        ));
      })}
    </group>
  );
}
