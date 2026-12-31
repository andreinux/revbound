const CONCRETE_DARK = "#b4ad9d";
const ROOF = "#6b5a4a";
const GLASS = "#7fa8b8";

function Box({ position, args, color, ...rest }) {
  return (
    <mesh position={position} castShadow receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Storefront({ width, color = "#c9a18c" }) {
  return (
    <group>
      <Box position={[0, 1.2, -0.02]} args={[width, 1.8, 0.05]} color="#75a7b5" />
      <Box position={[0, 0.1, -0.02]} args={[width, 1.8, 0.05]} color={color} />
      <Box position={[0, 2.6, -0.04]} args={[width + 0.4, 0.35, 0.12]} color="#444" />
      <Box position={[0, 2.45, 0.06]} args={[width + 0.55, 0.5, 0.03]} color="#e8b83e" />
      <Box position={[0, 1.15, -0.12]} args={[width * 0.18, 1.1, 0.1]} color="#2a2a2a" />
      <Box position={[0, 0.9, -0.1]} args={[width * 0.45, 0.9, 0.12]} color="#d9d9d9" />
    </group>
  );
}

function SariSariStore({ position, color }) {
  return (
    <group position={position}>
      <Box position={[0, 2.6, 0]} args={[4, 5.2, 3]} color={color} />
      <Storefront width={2.8} color="#e8b83e" />
      <Box position={[0, 5.3, 0]} args={[4.2, 0.25, 3.2]} color="#555" />
    </group>
  );
}

function House({ position, color = "#d8c6a5", height = 4 }) {
  return (
    <group position={position}>
      <Box position={[0, height / 2, 0]} args={[6, height, 6]} color={color} />
      <Box position={[0, height + 0.15, 0]} args={[6.3, 0.3, 6.3]} color={CONCRETE_DARK} />
      <Box position={[0, height * 0.55, -3.05]} args={[3, 2, 0.05]} color={GLASS} />
      <Box position={[0, 0.9, -3.05]} args={[1.6, 1.8, 0.08]} color="#2a2a2a" />
      <Box position={[0, 0.6, 3.05]} args={[2, 1.2, 0.1]} color="#e0c080" />
      <Box position={[3.2, 0, 3.05]} args={[0.05, 1.4, 2]} color="#888" />
    </group>
  );
}

function Commercial({ position, color, height = 5, width = 8, depth = 4 }) {
  return (
    <group position={position}>
      <Box position={[0, height / 2, 0]} args={[width, height, depth]} color={color} />
      <Box position={[0, height + 0.2, 0]} args={[width + 0.3, 0.4, depth + 0.3]} color={ROOF} />
      <Storefront width={width * 0.8} color={color} />
      <Box position={[0, height * 0.55, -depth / 2 - 0.03]} args={[width * 0.7, height * 0.35, 0.05]} color={GLASS} />
    </group>
  );
}

function Modern({ position, color = "#c2c7cc" }) {
  return (
    <group position={position}>
      <Box position={[0, 7, 0]} args={[8, 14, 5]} color={color} />
      <Box position={[0, 14.2, 0]} args={[8.3, 0.4, 5.3]} color={ROOF} />
      <Box position={[0, 8, -2.55]} args={[6, 3, 0.1]} color={GLASS} />
      <Box position={[0, 12, -2.55]} args={[6, 3, 0.1]} color={GLASS} />
      <Storefront width={6} color={color} />
    </group>
  );
}

function Older({ position, color = "#c4b08a" }) {
  return (
    <group position={position}>
      <Box position={[0, 4.5, 0]} args={[7, 9, 4]} color={color} />
      <Box position={[0, 9.2, 0]} args={[7.2, 0.4, 4.2]} color={ROOF} />
      <Box position={[0, 2.5, -2.05]} args={[4, 2, 0.05]} color={GLASS} />
      <Box position={[0, 5, -2.05]} args={[4, 2, 0.05]} color={GLASS} />
      <Storefront width={4} color={color} />
      <Box position={[0, 4.8, 2.05]} args={[6, 2.2, 0.1]} color="#7a7a7a" />
    </group>
  );
}

function BusStop({ position }) {
  return (
    <group position={position}>
      <Box position={[0, 1.8, 0]} args={[1.2, 3.6, 1.0]} color="#4a5a6a" />
      <Box position={[0, 3.9, 0]} args={[1.4, 0.15, 1.2]} color="#333" />
      <Box position={[0, 1.4, -0.6]} args={[0.8, 0.05, 0.8]} color="#ddd" />
    </group>
  );
}

const buildings = [
  { type: "sari", position: [-28, 0, -210], color: "#e4b83e" },
  { type: "sari", position: [-28, 0, -180], color: "#b8a13e" },
  { type: "house", position: [-26, 0, -140], color: "#d8c6a5" },
  { type: "house", position: [-26, 0, -115], color: "#c9a18c" },
  { type: "commercial", position: [-28, 0, -70], color: "#b8c2b0", height: 6, width: 9 },
  { type: "commercial", position: [-28, 0, -40], color: "#c9b99b", height: 5, width: 8 },
  { type: "modern", position: [-28, 0, 0], color: "#c2c7cc" },
  { type: "commercial", position: [-28, 0, 40], color: "#b9c4c5", height: 6, width: 9 },
  { type: "house", position: [-26, 0, 80], color: "#d4b5a1" },
  { type: "house", position: [-26, 0, 110], color: "#c9b99b" },
  { type: "older", position: [-28, 0, 160], color: "#c4b08a" },
  { type: "commercial", position: [-28, 0, 200], color: "#c8b28d", height: 7, width: 10 },
  { type: "modern", position: [-28, 0, 240], color: "#c2c7cc" },
  { type: "sari", position: [28, 0, -210], color: "#e56c35" },
  { type: "sari", position: [28, 0, -180], color: "#d9a13e" },
  { type: "house", position: [26, 0, -140], color: "#b7bfa8" },
  { type: "house", position: [26, 0, -115], color: "#d2b9a1" },
  { type: "commercial", position: [28, 0, -70], color: "#b7bfa8", height: 5, width: 9 },
  { type: "commercial", position: [28, 0, -40], color: "#c5b49a", height: 6, width: 8 },
  { type: "modern", position: [28, 0, 0], color: "#b0b6ba" },
  { type: "commercial", position: [28, 0, 40], color: "#b9c4c5", height: 5, width: 9 },
  { type: "house", position: [26, 0, 80], color: "#c8b28d" },
  { type: "house", position: [26, 0, 110], color: "#d8c6a5" },
  { type: "older", position: [28, 0, 160], color: "#c8a98b" },
  { type: "commercial", position: [28, 0, 200], color: "#d2b9a1", height: 7, width: 10 },
  { type: "modern", position: [28, 0, 240], color: "#c2c7cc" },
];

const details = [
  { position: [-14, 0, -200] },
  { position: [14, 0, -200] },
  { position: [-14, 0, 40] },
  { position: [14, 0, 40] },
  { position: [-14, 0, 200] },
  { position: [14, 0, 200] },
];

export default function CityBuildings() {
  return (
    <group>
      {buildings.map((b, i) => {
        switch (b.type) {
          case "sari":
            return <SariSariStore key={i} position={b.position} color={b.color} />;
          case "house":
            return <House key={i} position={b.position} color={b.color} />;
          case "modern":
            return <Modern key={i} position={b.position} color={b.color} />;
          case "older":
            return <Older key={i} position={b.position} color={b.color} />;
          default:
            return <Commercial key={i} position={b.position} color={b.color} height={b.height} width={b.width} />;
        }
      })}
      {details.map((d, i) => (
        <BusStop key={`d-${i}`} position={d.position} />
      ))}
    </group>
  );
}
