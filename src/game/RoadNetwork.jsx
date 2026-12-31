
function RoadSegment({
  x = 0,
  z = 0,
  width,
  length,
  horizontal = false,
  centerLine = false,
  junctions = [],
}) {
  const dashCount = Math.floor(length / 12);

  return (
    <group position={[x, 0, z]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        receiveShadow
      >
        <planeGeometry
          args={horizontal ? [length, width] : [width, length]}
        />
        <meshStandardMaterial color="#34383d" roughness={0.95} />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={
            horizontal
              ? [0, 0.025, side * (width / 2 - 0.15)]
              : [side * (width / 2 - 0.15), 0.025, 0]
          }
        >
          <boxGeometry
            args={horizontal ? [length, 0.025, 0.12] : [0.12, 0.025, length]}
          />
          <meshStandardMaterial color="#e5e5e5" />
        </mesh>
      ))}

      {centerLine &&
        Array.from({ length: dashCount }, (_, i) => {
          const offset = -length / 2 + i * 12 + 3;
          const worldPosition = z + offset;

          const nearJunction = junctions.some(
            (junction) => Math.abs(worldPosition - junction) < 13
          );

          if (nearJunction) return null;

          return (
            <mesh
              key={i}
              position={horizontal ? [offset, 0.03, 0] : [0, 0.03, offset]}
            >
              <boxGeometry
                args={horizontal ? [5, 0.025, 0.12] : [0.12, 0.025, 5]}
              />
              <meshStandardMaterial color="#f5d65c" />
            </mesh>
          );
        })}
    </group>
  );
}

function Sidewalk({ position, size }) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#a9a9a0" roughness={1} />
    </mesh>
  );
}

function Curb({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#d0cec5" roughness={1} />
    </mesh>
  );
}

function Building({
  position,
  width = 16,
  height = 9,
  depth = 14,
  color = "#c9b99b",
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, height + 0.2, 0]} castShadow>
        <boxGeometry args={[width + 0.5, 0.4, depth + 0.5]} />
        <meshStandardMaterial color="#77736c" />
      </mesh>

      {[-0.3, 0.3].map((offset) => (
        <mesh
          key={offset}
          position={[offset * width, height * 0.58, -depth / 2 - 0.012]}
        >
          <boxGeometry args={[width * 0.22, height * 0.28, 0.04]} />
          <meshStandardMaterial
            color="#75a7b5"
            roughness={0.35}
            metalness={0.1}
          />
        </mesh>
      ))}

      <mesh position={[0, height * 0.22, -depth / 2 - 0.025]}>
        <boxGeometry args={[width * 0.16, height * 0.44, 0.08]} />
        <meshStandardMaterial color="#594536" />
      </mesh>
    </group>
  );
}

function ChurchLandmark() {
  return (
    <group position={[-48, 0, -65]}>
      <mesh position={[0, 6, 0]} castShadow receiveShadow>
        <boxGeometry args={[27, 12, 38]} />
        <meshStandardMaterial color="#d8cbb4" />
      </mesh>

      <mesh position={[0, 12.5, 0]} castShadow>
        <boxGeometry args={[29, 1, 40]} />
        <meshStandardMaterial color="#8c5141" />
      </mesh>

      <mesh position={[0, 11, -19]} castShadow>
        <boxGeometry args={[9, 22, 9]} />
        <meshStandardMaterial color="#d8cbb4" />
      </mesh>

      <mesh position={[0, 23, -19]} castShadow>
        <coneGeometry args={[6, 7, 4]} />
        <meshStandardMaterial color="#75463c" />
      </mesh>

      <mesh position={[0, 13, -23.6]}>
        <boxGeometry args={[3, 5, 0.1]} />
        <meshStandardMaterial color="#493d35" />
      </mesh>

      <mesh position={[0, 3, -19.2]}>
        <boxGeometry args={[5, 6, 0.2]} />
        <meshStandardMaterial color="#5d4538" />
      </mesh>
    </group>
  );
}

function MarketLandmark() {
  return (
    <group position={[52, 0, 75]}>
      <mesh position={[0, 5, 0]} castShadow receiveShadow>
        <boxGeometry args={[42, 10, 34]} />
        <meshStandardMaterial color="#d5c6a7" />
      </mesh>

      <mesh position={[0, 10.8, 0]} castShadow>
        <boxGeometry args={[44, 1.2, 36]} />
        <meshStandardMaterial color="#8b5142" />
      </mesh>

      {[-12, 0, 12].map((x) => (
        <mesh key={x} position={[x, 3.5, -17.1]}>
          <boxGeometry args={[7, 6, 0.15]} />
          <meshStandardMaterial color="#504b43" />
        </mesh>
      ))}
    </group>
  );
}

function Streetlight({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 6, 6]} />
        <meshStandardMaterial color="#55585b" />
      </mesh>

      <mesh position={[0.7, 5.8, 0]}>
        <boxGeometry args={[1.5, 0.12, 0.12]} />
        <meshStandardMaterial color="#55585b" />
      </mesh>

      <mesh position={[1.35, 5.65, 0]}>
        <boxGeometry args={[0.55, 0.2, 0.35]} />
        <meshStandardMaterial
          color="#f8e7a5"
          emissive="#f5d982"
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.25, 2.4, 6]} />
        <meshStandardMaterial color="#755034" />
      </mesh>

      <mesh position={[0, 3, 0]} castShadow>
        <coneGeometry args={[1.5, 3, 7]} />
        <meshStandardMaterial color="#277544" />
      </mesh>

      <mesh position={[0, 4.1, 0]} castShadow>
        <coneGeometry args={[1.05, 2.3, 7]} />
        <meshStandardMaterial color="#36834b" />
      </mesh>
    </group>
  );
}

function Crosswalk({ z }) {
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const offset = (i - 4) * 0.85;

        return (
          <mesh key={i} position={[0, 0.045, z + offset]}>
            <boxGeometry args={[13.2, 0.025, 0.55]} />
            <meshStandardMaterial color="#f1f0e8" />
          </mesh>
        );
      })}
    </group>
  );
}

function StopLine({ z }) {
  return (
    <mesh position={[0, 0.04, z]}>
      <boxGeometry args={[13.2, 0.025, 0.18]} />
      <meshStandardMaterial color="#f1f0e8" />
    </mesh>
  );
}

function RoadSign({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.07, 2.8, 6]} />
        <meshStandardMaterial color="#777b7c" />
      </mesh>

      <mesh position={[0, 2.55, 0]}>
        <boxGeometry args={[1.1, 0.75, 0.12]} />
        <meshStandardMaterial color="#b83b35" />
      </mesh>

      <mesh position={[0, 2.55, 0.075]}>
        <boxGeometry args={[0.95, 0.6, 0.025]} />
        <meshStandardMaterial color="#e8e5dc" />
      </mesh>

      {/* Simple sign text is represented by a dark visual panel. */}
      <mesh position={[0, 2.55, 0.095]}>
        <boxGeometry args={[0.62, 0.12, 0.015]} />
        <meshStandardMaterial color="#373737" />
      </mesh>
    </group>
  );
}

function UtilityPole({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 4, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 8, 6]} />
        <meshStandardMaterial color="#795b42" />
      </mesh>

      <mesh position={[0, 7.2, 0]}>
        <boxGeometry args={[1.8, 0.13, 0.13]} />
        <meshStandardMaterial color="#795b42" />
      </mesh>

      {[-0.65, 0, 0.65].map((x) => (
        <mesh key={x} position={[x, 7.45, 0]}>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      ))}
    </group>
  );
}

function PedestrianPath({ z }) {
  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 8.5, 0.19, z]}>
          <boxGeometry args={[2.8, 0.025, 5]} />
          <meshStandardMaterial color="#c4c1b7" />
        </mesh>
      ))}
    </group>
  );
}

export default function RoadNetwork() {
  const junctions = [-180, 0, 180];

  const buildings = [
    { position: [-85, 0, -220], width: 20, height: 12, color: "#c8a98b" },
    { position: [80, 0, -220], width: 24, height: 15, color: "#d8c6a5" },
    { position: [-85, 0, -105], width: 18, height: 10, color: "#b8c2b0" },
    { position: [85, 0, -105], width: 20, height: 13, color: "#c9a18c" },
    { position: [-85, 0, 45], width: 22, height: 12, color: "#c9b99b" },
    { position: [85, 0, 45], width: 20, height: 11, color: "#b9c4c5" },
    { position: [-85, 0, 200], width: 24, height: 14, color: "#c5b49a" },
    { position: [85, 0, 200], width: 22, height: 12, color: "#d4b5a1" },
    { position: [-205, 0, -100], width: 22, height: 10, color: "#c8b28d" },
    { position: [205, 0, -100], width: 24, height: 12, color: "#b7bfa8" },
    { position: [-205, 0, 100], width: 20, height: 11, color: "#d2b9a1" },
    { position: [205, 0, 100], width: 22, height: 13, color: "#c4b5a2" },
  ];

  const trees = [
    [-18, 0, -240], [18, 0, -240],
    [-18, 0, -190], [18, 0, -190],
    [-18, 0, 70], [18, 0, 70],
    [-18, 0, 115], [18, 0, 115],
    [-18, 0, 220], [18, 0, 220],
    [-175, 0, -180], [175, 0, -180],
    [-175, 0, 0], [175, 0, 0],
    [-175, 0, 180], [175, 0, 180],
    [-25, 0, 420], [25, 0, 420],
    [-25, 0, 550], [25, 0, 550],
    [-25, 0, 680], [25, 0, 680],
  ];

  const streetlights = [
    [-11.3, 0, -200], [11.3, 0, -100],
    [-11.3, 0, 100], [11.3, 0, 200],
    [-11.3, 0, 350], [11.3, 0, 500],
    [-13, 0, 650], [13, 0, 800],
  ];

  const utilityPoles = [
    [-13, 0, -260], [13, 0, -130],
    [-13, 0, 80], [13, 0, 260],
    [-13, 0, 440], [13, 0, 620],
    [-13, 0, 800],
  ];

  return (
    <group>
      {/* Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.12, 150]}
        receiveShadow
      >
        <planeGeometry args={[1200, 1500]} />
        <meshStandardMaterial color="#668653" />
      </mesh>

      {/* Main town avenue */}
      <RoadSegment
        x={0}
        z={-100}
        width={14}
        length={800}
        centerLine
        junctions={junctions}
      />

      {/* Connected highway */}
      <RoadSegment
        x={0}
        z={600}
        width={18}
        length={600}
        centerLine
      />

      {/* Town cross streets */}
      {junctions.map((z) => (
        <RoadSegment
          key={`cross-${z}`}
          x={0}
          z={z}
          width={11}
          length={360}
          horizontal
        />
      ))}

      {/* Side streets */}
      {[-130, 130].map((x) => (
        <RoadSegment
          key={`side-${x}`}
          x={x}
          z={30}
          width={10}
          length={660}
        />
      ))}

      {/* Main avenue sidewalks */}
      {[-1, 1].map((side) => (
        <Sidewalk
          key={side}
          position={[side * 8.5, 0.08, -100]}
          size={[2.8, 0.18, 800]}
        />
      ))}

      {/* Highway sidewalks */}
      {[-1, 1].map((side) => (
        <Sidewalk
          key={`highway-${side}`}
          position={[side * 10.5, 0.08, 600]}
          size={[2.8, 0.18, 600]}
        />
      ))}

      {/* Main avenue curbs */}
      {[-1, 1].map((side) => (
        <Curb
          key={`curb-${side}`}
          position={[side * 10, 0.12, -100]}
          size={[0.22, 0.24, 800]}
        />
      ))}

      {/* Highway curbs */}
      {[-1, 1].map((side) => (
        <Curb
          key={`highway-curb-${side}`}
          position={[side * 12, 0.12, 600]}
          size={[0.22, 0.24, 600]}
        />
      ))}

      {/* Crosswalks and stop lines at the three intersections */}
      {junctions.map((z) => (
        <group key={`crossing-${z}`}>
          <Crosswalk z={z - 7} />
          <Crosswalk z={z + 7} />
          <StopLine z={z - 11} />
          <StopLine z={z + 11} />
          <PedestrianPath z={z} />
        </group>
      ))}

      {/* Buildings and landmarks */}
      {buildings.map((building, index) => (
        <Building key={index} {...building} />
      ))}

      <ChurchLandmark />
      <MarketLandmark />

      {/* Streetlights */}
      {streetlights.map((position, index) => (
        <Streetlight key={index} position={position} />
      ))}

      {/* Roadside signs */}
      <RoadSign position={[-12.2, 0, -165]} />
      <RoadSign position={[12.2, 0, 15]} />
      <RoadSign position={[-12.2, 0, 195]} />

      {/* Utility poles */}
      {utilityPoles.map((position, index) => (
        <UtilityPole key={index} position={position} />
      ))}

      {/* Trees */}
      {trees.map((position, index) => (
        <Tree
          key={index}
          position={position}
          scale={index % 3 === 0 ? 1.15 : 0.9}
        />
      ))}
    </group>
  );
}
