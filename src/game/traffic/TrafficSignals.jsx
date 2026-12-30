import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { INTERSECTIONS } from "./trafficData";
import { getIntersectionSignals } from "./trafficSimulation";

const SIGNAL_COLORS = {
  red: { active: "#ff3838", emissive: "#d91c1c", dim: "#3b1717" },
  yellow: { active: "#ffd23f", emissive: "#d99f11", dim: "#3d3315" },
  green: { active: "#2ee66b", emissive: "#15b84b", dim: "#153620" },
};

function SignalHead({ intersection, axis, position, rotationY, signalTimeRef }) {
  const redMatRef = useRef();
  const yellowMatRef = useRef();
  const greenMatRef = useRef();

  useFrame(() => {
    const signals = getIntersectionSignals(
      intersection,
      signalTimeRef.current
    );
    const activeState = signals[axis];

    if (redMatRef.current) {
      const on = activeState === "red";
      redMatRef.current.color.set(
        on ? SIGNAL_COLORS.red.active : SIGNAL_COLORS.red.dim
      );
      redMatRef.current.emissive.set(
        on ? SIGNAL_COLORS.red.emissive : "#000000"
      );
      redMatRef.current.emissiveIntensity = on ? 2.1 : 0;
    }

    if (yellowMatRef.current) {
      const on = activeState === "yellow";
      yellowMatRef.current.color.set(
        on ? SIGNAL_COLORS.yellow.active : SIGNAL_COLORS.yellow.dim
      );
      yellowMatRef.current.emissive.set(
        on ? SIGNAL_COLORS.yellow.emissive : "#000000"
      );
      yellowMatRef.current.emissiveIntensity = on ? 2.0 : 0;
    }

    if (greenMatRef.current) {
      const on = activeState === "green";
      greenMatRef.current.color.set(
        on ? SIGNAL_COLORS.green.active : SIGNAL_COLORS.green.dim
      );
      greenMatRef.current.emissive.set(
        on ? SIGNAL_COLORS.green.emissive : "#000000"
      );
      greenMatRef.current.emissiveIntensity = on ? 2.0 : 0;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vertical pole */}
      <mesh position={[0, 2.75, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 5.5, 6]} />
        <meshStandardMaterial color="#3c424a" metalness={0.55} roughness={0.5} />
      </mesh>

      {/* Short arm extending toward the road */}
      <mesh position={[0.75, 5.25, 0]}>
        <boxGeometry args={[1.6, 0.12, 0.12]} />
        <meshStandardMaterial color="#3c424a" metalness={0.55} roughness={0.5} />
      </mesh>

      {/* Signal housing */}
      <mesh position={[1.35, 4.9, 0]} castShadow>
        <boxGeometry args={[0.52, 1.38, 0.34]} />
        <meshStandardMaterial color="#1d2126" roughness={0.75} />
      </mesh>

      {/* Red lens (top) */}
      <mesh position={[1.35, 5.28, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.145, 0.145, 0.05, 12]} />
        <meshStandardMaterial
          ref={redMatRef}
          color={SIGNAL_COLORS.red.dim}
          roughness={0.25}
        />
      </mesh>

      {/* Yellow lens (middle) */}
      <mesh position={[1.35, 4.9, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.145, 0.145, 0.05, 12]} />
        <meshStandardMaterial
          ref={yellowMatRef}
          color={SIGNAL_COLORS.yellow.dim}
          roughness={0.25}
        />
      </mesh>

      {/* Green lens (bottom) */}
      <mesh position={[1.35, 4.52, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.145, 0.145, 0.05, 12]} />
        <meshStandardMaterial
          ref={greenMatRef}
          color={SIGNAL_COLORS.green.dim}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

export default function TrafficSignals({ signalTimeRef }) {
  return (
    <group>
      {INTERSECTIONS.map((intersection) => {
        const z = intersection.z;
        return (
          <group key={intersection.id}>
            {/* Southbound NS traffic approaching from -Z */}
            <SignalHead
              intersection={intersection}
              axis="ns"
              position={[-8.2, 0, z + 7.2]}
              rotationY={0}
              signalTimeRef={signalTimeRef}
            />
            {/* Northbound NS traffic approaching from +Z */}
            <SignalHead
              intersection={intersection}
              axis="ns"
              position={[8.2, 0, z - 7.2]}
              rotationY={Math.PI}
              signalTimeRef={signalTimeRef}
            />
            {/* Eastbound EW traffic approaching from -X */}
            <SignalHead
              intersection={intersection}
              axis="ew"
              position={[8.2, 0, z + 7.2]}
              rotationY={Math.PI / 2}
              signalTimeRef={signalTimeRef}
            />
            {/* Westbound EW traffic approaching from +X */}
            <SignalHead
              intersection={intersection}
              axis="ew"
              position={[-8.2, 0, z - 7.2]}
              rotationY={-Math.PI / 2}
              signalTimeRef={signalTimeRef}
            />
          </group>
        );
      })}
    </group>
  );
}
