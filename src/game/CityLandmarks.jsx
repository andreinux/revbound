
function CityHall() {
  return (
    <group position={[0, 0, -260]}>
      <mesh position={[0, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[30, 8, 24]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
      <mesh position={[0, 8.5, 0]} castShadow>
        <boxGeometry args={[32, 1, 26]} />
        <meshStandardMaterial color="#8c5141" />
      </mesh>
      <mesh position={[0, 5, -12.1]} castShadow>
        <boxGeometry args={[8, 10, 0.3]} />
        <meshStandardMaterial color="#e0d9cb" />
      </mesh>
      {[-8, 8].map((x) => (
        <mesh key={x} position={[x, 4, -12.15]} castShadow>
          <boxGeometry args={[3, 8, 0.2]} />
          <meshStandardMaterial color="#b8c2c8" />
        </mesh>
      ))}
      <mesh position={[0, 1.5, -12.2]}>
        <boxGeometry args={[6, 3, 0.1]} />
        <meshStandardMaterial color="#594536" />
      </mesh>
    </group>
  );
}

function Pasilong() {
  return (
    <group position={[60, 0, -60]}>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[12, 12, 0.3, 16]} />
        <meshStandardMaterial color="#c9c3b5" />
      </mesh>
      <mesh position={[0, 3.5, 0]} castShadow>
        <cylinderGeometry args={[10, 10, 0.4, 16]} />
        <meshStandardMaterial color="#8c5141" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 9, 1.75, Math.sin(a) * 9]}
            castShadow
          >
            <cylinderGeometry args={[0.2, 0.2, 3.5, 6]} />
            <meshStandardMaterial color="#55585b" />
          </mesh>
        );
      })}
    </group>
  );
}

function Boardwalk() {
  return (
    <group position={[0, 0, 900]}>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[40, 0.4, 20]} />
        <meshStandardMaterial color="#b89a78" />
      </mesh>
      {[-18, 18].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]} castShadow>
          <boxGeometry args={[0.3, 2.4, 20]} />
          <meshStandardMaterial color="#55585b" />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          position={[-15 + i * 6, 0.6, 8]}
          castShadow
        >
          <boxGeometry args={[0.2, 1.2, 0.2]} />
          <meshStandardMaterial color="#55585b" />
        </mesh>
      ))}
    </group>
  );
}

export default function CityLandmarks() {
  return (
    <group>
      <CityHall />
      <Pasilong />
      <Boardwalk />
    </group>
  );
}
