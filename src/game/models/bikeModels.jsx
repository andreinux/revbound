import { getBikeModelSpec } from "./bikeModelSpecs";
import {
  BrakeCaliper,
  ExhaustMuffler,
  Footpegs,
  FrontFork,
  HandlebarAssembly,
  MotorcycleWheel,
  RearFenderAndPlate,
  RearSuspension,
  TurnSignals,
} from "./motorcycleParts";

/* 1. UNDERBONE 150 — slim spine frame, narrow sharp apron, high tail, twin shocks */
function Underbone150Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.105}
        topY={1.48}
        topZ={-0.7}
      />
      <BrakeCaliper position={[0.11, spec.frontRadius + 0.08, spec.frontZ + 0.14]} color={accent} />
      <RearSuspension rearZ={spec.rearZ} wheelRadius={spec.rearRadius} spread={0.145} accentColor={accent} />

      {/* Narrow front fender */}
      <mesh position={[0, 0.85, spec.frontZ + 0.03]} rotation={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.19, 0.08, 0.44]} />
        <meshStandardMaterial color={paint} roughness={0.35} />
      </mesh>

      {/* Exposed central underbone spine frame */}
      <mesh position={[0, 0.96, -0.05]} rotation={[-0.36, 0, 0]} castShadow>
        <boxGeometry args={[0.16, 0.14, 1.0]} />
        <meshStandardMaterial color="#2b313a" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.72, -0.08]} castShadow>
        <boxGeometry args={[0.26, 0.28, 0.46]} />
        <meshStandardMaterial color="#4e5662" metalness={0.75} roughness={0.32} />
      </mesh>
      {/* Belly chin guard */}
      <mesh position={[0, 0.56, -0.22]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.22, 0.08, 0.34]} />
        <meshStandardMaterial color="#1f242b" roughness={0.7} />
      </mesh>

      {/* Narrow angular front leg shield / fairing */}
      <mesh position={[0, 1.18, -0.58]} rotation={[-0.24, 0, 0]} castShadow>
        <boxGeometry args={[0.38, 0.52, 0.26]} />
        <meshStandardMaterial color={paint} roughness={0.35} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.2, 1.08, -0.45]}
          rotation={[0, -side * 0.18, 0]}
          castShadow
        >
          <boxGeometry args={[0.075, 0.48, 0.36]} />
          <meshStandardMaterial color={paint} roughness={0.38} />
        </mesh>
      ))}

      {/* Slim nose cowl & diamond headlight */}
      <mesh position={[0, 1.38, -0.78]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.36, 0.28, 0.28]} />
        <meshStandardMaterial color={paint} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.36, -0.92]}>
        <boxGeometry args={[0.22, 0.13, 0.04]} />
        <meshStandardMaterial color="#fff8d6" emissive="#ffefb5" emissiveIntensity={1.1} />
      </mesh>
      {/* Accent nose stripe */}
      <mesh position={[0, 1.48, -0.84]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.12]} />
        <meshStandardMaterial color={accent} roughness={0.35} />
      </mesh>
      <TurnSignals position={[0, 1.24, -0.82]} spread={0.25} size={0.04} />

      {/* Slim side boomerang panels */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.16, 1.16, 0.4]}
          rotation={[-0.22, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.085, 0.2, 0.88]} />
          <meshStandardMaterial color={paint} roughness={0.38} />
        </mesh>
      ))}

      {/* High pointed tail & brake light */}
      <mesh position={[0, 1.28, 0.84]} rotation={[-0.28, 0, 0]} castShadow>
        <boxGeometry args={[0.3, 0.16, 0.46]} />
        <meshStandardMaterial color={paint} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.32, 1.07]} rotation={[-0.28, 0, 0]}>
        <boxGeometry args={[0.19, 0.08, 0.04]} />
        <meshStandardMaterial color="#ff2e2e" emissive="#ff1111" emissiveIntensity={0.9} />
      </mesh>
      <TurnSignals position={[0, 1.18, 0.99]} spread={0.2} size={0.036} />
      {/* Rear grab wing */}
      <mesh position={[0, 1.42, 0.9]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.34, 0.045, 0.22]} />
        <meshStandardMaterial color="#252b33" metalness={0.65} />
      </mesh>

      {/* Stepped slim sport seat */}
      <mesh position={[0, 1.32, 0.22]} castShadow>
        <boxGeometry args={[0.29, 0.13, 0.56]} />
        <meshStandardMaterial color="#17191d" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.38, 0.6]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.27, 0.12, 0.36]} />
        <meshStandardMaterial color="#1f2228" roughness={0.85} />
      </mesh>

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.56, -0.71]}
        barWidth={0.82}
        mirrorStyle="angular"
        dashStyle="digital"
        dashAccent={accent}
      />
      <Footpegs positionY={0.66} positionZ={0.22} spread={0.31} color={accent} />
      <ExhaustMuffler style="slim-chrome" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} sport />
    </>
  );
}

/* 2. URBAN 125 — rounded everyday city scooter, flat floorboard, practical proportions */
function Urban125Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.12}
        topY={1.34}
        topZ={-0.66}
      />
      <BrakeCaliper position={[0.12, spec.frontRadius + 0.07, spec.frontZ + 0.12]} />
      <RearSuspension rearZ={spec.rearZ} wheelRadius={spec.rearRadius} spread={0.165} />

      {/* Rounded front fender */}
      <mesh position={[0, 0.72, spec.frontZ + 0.04]} rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.12, 0.42]} />
        <meshStandardMaterial color={paint} roughness={0.35} />
      </mesh>

      {/* Practical flat step-through floorboard */}
      <mesh position={[0, 0.58, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.1, 0.74]} />
        <meshStandardMaterial color="#232830" roughness={0.9} />
      </mesh>

      {/* Rounded front apron bodywork */}
      <mesh position={[0, 1.05, -0.58]} scale={[1.05, 1.25, 0.75]} castShadow>
        <sphereGeometry args={[0.32, 14, 12]} />
        <meshStandardMaterial color={paint} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.0, -0.44]} castShadow>
        <boxGeometry args={[0.54, 0.68, 0.24]} />
        <meshStandardMaterial color="#262c34" roughness={0.75} />
      </mesh>
      {/* Accent front badge strip */}
      <mesh position={[0, 1.15, -0.82]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.24, 0.28, 0.045]} />
        <meshStandardMaterial color={accent} roughness={0.35} />
      </mesh>

      {/* Rounded upper headlight cowl */}
      <mesh position={[0, 1.48, -0.73]} scale={[1.15, 0.78, 0.9]} castShadow>
        <sphereGeometry args={[0.21, 12, 10]} />
        <meshStandardMaterial color={paint} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.48, -0.92]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 14]} />
        <meshStandardMaterial color="#fff8d6" emissive="#ffefb5" emissiveIntensity={1.0} />
      </mesh>
      <TurnSignals position={[0, 1.18, -0.76]} spread={0.31} size={0.05} />

      {/* Smooth rounded under-seat side panels */}
      <mesh position={[0, 1.04, 0.42]} scale={[1.0, 0.72, 1.45]} castShadow>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshStandardMaterial color={paint} roughness={0.36} />
      </mesh>
      {/* Lower engine/CVT cover */}
      <mesh position={[-0.18, 0.56, 0.5]} castShadow>
        <boxGeometry args={[0.18, 0.24, 0.62]} />
        <meshStandardMaterial color="#2a2f37" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Wide comfortable scooter seat */}
      <mesh position={[0, 1.32, 0.36]} castShadow>
        <boxGeometry args={[0.48, 0.18, 0.88]} />
        <meshStandardMaterial color="#1d2026" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.32, -0.07]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.46, 10]} />
        <meshStandardMaterial color="#1d2026" roughness={0.88} />
      </mesh>

      {/* Practical rear grab rail & taillight */}
      <mesh position={[0, 1.36, 0.88]}>
        <boxGeometry args={[0.46, 0.055, 0.24]} />
        <meshStandardMaterial color="#aeb6bf" metalness={0.78} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.14, 0.92]}>
        <boxGeometry args={[0.28, 0.12, 0.06]} />
        <meshStandardMaterial color="#ff2b2b" emissive="#ee1111" emissiveIntensity={0.9} />
      </mesh>
      <TurnSignals position={[0, 1.14, 0.9]} spread={0.23} size={0.04} />

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.56, -0.69]}
        barWidth={0.84}
        mirrorStyle="round"
        dashStyle="round"
        dashAccent={accent}
      />
      <ExhaustMuffler style="compact-commuter" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} />
    </>
  );
}

/* 3. LIGHT 125 — smallest compact scooter, minimal panels, classic round lamp */
function Light125Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.105}
        topY={1.3}
        topZ={-0.63}
      />
      <RearSuspension rearZ={spec.rearZ} wheelRadius={spec.rearRadius} spread={0.145} />

      {/* Minimal front fender */}
      <mesh position={[0, 0.66, spec.frontZ + 0.02]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.21, 0.08, 0.34]} />
        <meshStandardMaterial color={paint} roughness={0.4} />
      </mesh>

      {/* Compact flat deck */}
      <mesh position={[0, 0.54, -0.08]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.08, 0.62]} />
        <meshStandardMaterial color="#252930" roughness={0.9} />
      </mesh>

      {/* Exposed lightweight front steering column + minimal shield */}
      <mesh position={[0, 1.02, -0.58]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.36, 0.58, 0.2]} />
        <meshStandardMaterial color={paint} roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.02, -0.69]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.22, 0.34, 0.03]} />
        <meshStandardMaterial color={accent} roughness={0.4} />
      </mesh>

      {/* Simple round headlight */}
      <group position={[0, 1.38, -0.74]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.135, 0.11, 0.14, 14]} />
          <meshStandardMaterial color="#2b3038" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.075]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.02, 14]} />
          <meshStandardMaterial color="#fff9d8" emissive="#fff0b3" emissiveIntensity={1.0} />
        </mesh>
      </group>
      <TurnSignals position={[0, 1.36, -0.7]} spread={0.25} size={0.038} />

      {/* Small minimal rear pods */}
      <mesh position={[0, 0.96, 0.38]} scale={[0.92, 0.65, 1.15]} castShadow>
        <sphereGeometry args={[0.29, 12, 10]} />
        <meshStandardMaterial color={paint} roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.24, 0.32]} castShadow>
        <boxGeometry args={[0.38, 0.14, 0.72]} />
        <meshStandardMaterial color="#20242a" roughness={0.88} />
      </mesh>

      {/* Minimal rear loop rail & round taillight */}
      <mesh position={[0, 1.26, 0.76]}>
        <boxGeometry args={[0.34, 0.04, 0.18]} />
        <meshStandardMaterial color="#b4bcc4" metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.06, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.05, 12]} />
        <meshStandardMaterial color="#ff3030" emissive="#e81414" emissiveIntensity={0.85} />
      </mesh>
      <TurnSignals position={[0, 1.06, 0.76]} spread={0.18} size={0.032} />

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.54, -0.66]}
        barWidth={0.78}
        mirrorStyle="round"
        mirrorHeight={0.22}
        dashStyle="round"
        dashAccent={accent}
      />
      <ExhaustMuffler style="mini-stubby" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} />
    </>
  );
}

/* 4. TOURER 155 — large maxi-scooter, wide fairing, tall windscreen, long sofa seat */
function Tourer155Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.155}
        topY={1.52}
        topZ={-0.76}
      />
      <BrakeCaliper position={[0.14, spec.frontRadius + 0.08, spec.frontZ + 0.14]} />
      <RearSuspension rearZ={spec.rearZ} wheelRadius={spec.rearRadius} spread={0.21} />

      {/* Full touring front fender */}
      <mesh position={[0, 0.8, spec.frontZ + 0.04]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.31, 0.13, 0.56]} />
        <meshStandardMaterial color={paint} roughness={0.34} />
      </mesh>

      {/* Enclosed center tunnel (maxi-scooter backbone) */}
      <mesh position={[0, 0.76, -0.14]} castShadow>
        <boxGeometry args={[0.34, 0.42, 0.96]} />
        <meshStandardMaterial color="#20252d" roughness={0.75} />
      </mesh>
      {/* Wide passenger/rider floorboards */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.28, 0.56, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.09, 0.96]} />
          <meshStandardMaterial color="#262c35" roughness={0.85} />
        </mesh>
      ))}

      {/* Wide maxi front fairing */}
      <mesh position={[0, 1.16, -0.74]} castShadow>
        <boxGeometry args={[0.78, 0.68, 0.44]} />
        <meshStandardMaterial color={paint} roughness={0.34} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.36, 1.0, -0.52]}
          rotation={[0, -side * 0.16, 0]}
          castShadow
        >
          <boxGeometry args={[0.16, 0.62, 0.48]} />
          <meshStandardMaterial color={paint} roughness={0.36} />
        </mesh>
      ))}
      {/* Accent touring trim */}
      <mesh position={[0, 1.38, -0.96]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[0.68, 0.09, 0.08]} />
        <meshStandardMaterial color={accent} metalness={0.45} roughness={0.32} />
      </mesh>

      {/* Twin wide projector headlights */}
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 1.24, -0.98]}>
          <boxGeometry args={[0.22, 0.13, 0.04]} />
          <meshStandardMaterial color="#fff9dd" emissive="#fff0ba" emissiveIntensity={1.2} />
        </mesh>
      ))}
      <TurnSignals position={[0, 1.12, -0.93]} spread={0.41} size={0.052} />

      {/* Tall touring windscreen */}
      <mesh position={[0, 1.78, -0.82]} rotation={[-0.36, 0, 0]}>
        <boxGeometry args={[0.62, 0.6, 0.045]} />
        <meshStandardMaterial
          color="#24384c"
          transparent
          opacity={0.56}
          roughness={0.12}
          metalness={0.25}
        />
      </mesh>

      {/* Wide touring body panels */}
      <mesh position={[0, 1.08, 0.52]} castShadow>
        <boxGeometry args={[0.66, 0.44, 1.06]} />
        <meshStandardMaterial color={paint} roughness={0.34} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.34, 1.08, 0.6]}>
          <boxGeometry args={[0.07, 0.22, 0.72]} />
          <meshStandardMaterial color={accent} metalness={0.35} roughness={0.35} />
        </mesh>
      ))}

      {/* Long plush two-tier maxi sofa seat with lumbar bolster */}
      <mesh position={[0, 1.32, 0.24]} castShadow>
        <boxGeometry args={[0.56, 0.19, 0.66]} />
        <meshStandardMaterial color="#181b21" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.43, 0.52]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.42, 0.16, 0.16]} />
        <meshStandardMaterial color="#232730" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.4, 0.76]} castShadow>
        <boxGeometry args={[0.52, 0.17, 0.56]} />
        <meshStandardMaterial color="#181b21" roughness={0.85} />
      </mesh>

      {/* Wide grab wings & rear light bar */}
      <mesh position={[0, 1.4, 1.06]}>
        <boxGeometry args={[0.62, 0.07, 0.22]} />
        <meshStandardMaterial color="#424954" metalness={0.65} />
      </mesh>
      <mesh position={[0, 1.18, 1.08]}>
        <boxGeometry args={[0.48, 0.11, 0.06]} />
        <meshStandardMaterial color="#ff2a2a" emissive="#ee1111" emissiveIntensity={1.0} />
      </mesh>
      <TurnSignals position={[0, 1.18, 1.06]} spread={0.32} size={0.045} />

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.56, -0.73]}
        barWidth={0.94}
        mirrorStyle="angular"
        mirrorHeight={0.28}
        dashStyle="twin"
        dashAccent={accent}
      />
      <ExhaustMuffler style="maxi-touring" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} />
    </>
  );
}

/* 5. TRAIL 160 — adventure scooter, high beak fender, crash bars, handguards, upswept exhaust */
function Trail160Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.14}
        topY={1.54}
        topZ={-0.72}
        style="rugged"
      />
      <BrakeCaliper position={[0.13, spec.frontRadius + 0.09, spec.frontZ + 0.14]} />
      <RearSuspension
        rearZ={spec.rearZ}
        wheelRadius={spec.rearRadius}
        spread={0.185}
        springColor="#d8e0e8"
        accentColor={accent}
      />

      {/* Low mudguard + signature high rally beak */}
      <mesh position={[0, 0.86, spec.frontZ + 0.06]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.25, 0.07, 0.36]} />
        <meshStandardMaterial color="#1f2429" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.12, -0.92]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.3, 0.09, 0.48]} />
        <meshStandardMaterial color={paint} roughness={0.48} />
      </mesh>

      {/* Rugged skid plate & center tunnel */}
      <mesh position={[0, 0.54, -0.18]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.09, 0.72]} />
        <meshStandardMaterial color="#9aa3ad" metalness={0.72} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.84, -0.1]} castShadow>
        <boxGeometry args={[0.32, 0.44, 0.88]} />
        <meshStandardMaterial color="#2a2f35" roughness={0.8} />
      </mesh>

      {/* Tall adventure front tower fairing */}
      <mesh position={[0, 1.38, -0.68]} rotation={[-0.16, 0, 0]} castShadow>
        <boxGeometry args={[0.56, 0.62, 0.34]} />
        <meshStandardMaterial color={paint} roughness={0.48} />
      </mesh>
      {/* Side protective crash bars */}
      {[-1, 1].map((side) => (
        <group key={`bar-${side}`}>
          <mesh position={[side * 0.34, 1.06, -0.34]} rotation={[0.32, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.78, 8]} />
            <meshStandardMaterial color="#1f2328" metalness={0.6} roughness={0.55} />
          </mesh>
          <mesh position={[side * 0.34, 0.96, -0.64]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.14, 8]} />
            <meshStandardMaterial color="#1f2328" metalness={0.6} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Twin stacked rugged adventure headlights */}
      {[1.32, 1.48].map((y) => (
        <mesh key={y} position={[0, y, -0.87]}>
          <boxGeometry args={[0.26, 0.11, 0.04]} />
          <meshStandardMaterial color="#fff8d4" emissive="#ffefb0" emissiveIntensity={1.15} />
        </mesh>
      ))}
      <TurnSignals position={[0, 1.24, -0.83]} spread={0.34} size={0.046} />

      {/* Upright rally windscreen */}
      <mesh position={[0, 1.82, -0.78]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.42, 0.48, 0.04]} />
        <meshStandardMaterial
          color="#2c3c48"
          transparent
          opacity={0.52}
          roughness={0.2}
        />
      </mesh>

      {/* Angular rugged rear side panels */}
      <mesh position={[0, 1.14, 0.46]} castShadow>
        <boxGeometry args={[0.52, 0.36, 0.92]} />
        <meshStandardMaterial color={paint} roughness={0.48} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.27, 1.12, 0.42]}>
          <boxGeometry args={[0.055, 0.2, 0.56]} />
          <meshStandardMaterial color={accent} roughness={0.55} />
        </mesh>
      ))}

      {/* Upright grippy seat + rear utility rack */}
      <mesh position={[0, 1.38, 0.34]} castShadow>
        <boxGeometry args={[0.42, 0.17, 0.84]} />
        <meshStandardMaterial color="#1b1e23" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.4, 0.92]}>
        <boxGeometry args={[0.44, 0.06, 0.34]} />
        <meshStandardMaterial color="#252b31" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.22, 0.96]}>
        <boxGeometry args={[0.26, 0.1, 0.05]} />
        <meshStandardMaterial color="#ff2d2d" emissive="#ee1111" emissiveIntensity={0.9} />
      </mesh>
      <TurnSignals position={[0, 1.22, 0.94]} spread={0.24} size={0.04} />

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.59, -0.71]}
        barWidth={0.96}
        mirrorStyle="angular"
        mirrorHeight={0.28}
        hasHandguards
        handguardColor="#262c30"
        dashStyle="digital"
        dashAccent={accent}
      />
      <Footpegs positionY={0.68} positionZ={0.22} spread={0.35} color="#4e565e" />
      <ExhaustMuffler style="high-adventure" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} />
    </>
  );
}

/* 6. SPORT 155 — aggressive angular fairings, split LED eyes, aero winglets, mono-shock, carbon muffler */
function Sport155Body({ paint, accent, spec, handlebarRef }) {
  return (
    <>
      <FrontFork
        frontZ={spec.frontZ}
        wheelRadius={spec.frontRadius}
        spread={0.135}
        topY={1.48}
        topZ={-0.74}
        style="inverted"
        color="#c89e4c"
      />
      <BrakeCaliper position={[0.13, spec.frontRadius + 0.08, spec.frontZ + 0.14]} color="#e34b3f" />
      <RearSuspension
        rearZ={spec.rearZ}
        wheelRadius={spec.rearRadius}
        style="mono"
        accentColor={accent}
      />

      {/* Sport cut fender */}
      <mesh position={[0, 0.78, spec.frontZ + 0.04]} rotation={[-0.32, 0, 0]} castShadow>
        <boxGeometry args={[0.25, 0.075, 0.42]} />
        <meshStandardMaterial color={paint} roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Aggressive stepped sport center spine */}
      <mesh position={[0, 0.86, -0.06]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.28, 0.34, 0.98]} />
        <meshStandardMaterial color="#1a1d24" roughness={0.65} />
      </mesh>

      {/* Sharp angular front nose fairing */}
      <mesh position={[0, 1.24, -0.78]} rotation={[0.28, 0, 0]} castShadow>
        <boxGeometry args={[0.56, 0.46, 0.42]} />
        <meshStandardMaterial color={paint} roughness={0.26} metalness={0.22} />
      </mesh>
      {/* Multi-layer sculpted side fairings + aero winglets */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 0.29, 1.06, -0.44]}
            rotation={[-0.25, -side * 0.22, 0]}
            castShadow
          >
            <boxGeometry args={[0.12, 0.46, 0.62]} />
            <meshStandardMaterial color={paint} roughness={0.28} metalness={0.2} />
          </mesh>
          {/* Accent aero winglet */}
          <mesh
            position={[side * 0.37, 1.2, -0.74]}
            rotation={[0.25, side * 0.12, -side * 0.24]}
          >
            <boxGeometry args={[0.18, 0.036, 0.2]} />
            <meshStandardMaterial color={accent} roughness={0.3} metalness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Aggressive split twin LED headlights */}
      {[-0.18, 0.18].map((x) => (
        <mesh
          key={x}
          position={[x, 1.26, -1.01]}
          rotation={[0.25, x > 0 ? -0.22 : 0.22, x > 0 ? 0.18 : -0.18]}
        >
          <boxGeometry args={[0.2, 0.065, 0.04]} />
          <meshStandardMaterial color="#f5fbff" emissive="#d8efff" emissiveIntensity={1.45} />
        </mesh>
      ))}
      <TurnSignals position={[0, 1.12, -0.92]} spread={0.34} size={0.04} />

      {/* Low sleek smoked aero visor */}
      <mesh position={[0, 1.54, -0.84]} rotation={[-0.62, 0, 0]}>
        <boxGeometry args={[0.42, 0.34, 0.038]} />
        <meshStandardMaterial
          color="#161b24"
          transparent
          opacity={0.72}
          roughness={0.12}
          metalness={0.35}
        />
      </mesh>

      {/* Razor upswept sport tail fairings */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.22, 1.2, 0.48]}
          rotation={[-0.24, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.11, 0.26, 0.96]} />
          <meshStandardMaterial color={paint} roughness={0.28} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 1.32, 0.92]} rotation={[-0.36, 0, 0]} castShadow>
        <boxGeometry args={[0.38, 0.16, 0.42]} />
        <meshStandardMaterial color={paint} roughness={0.28} metalness={0.2} />
      </mesh>
      {/* Split aggressive LED taillight */}
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 1.36, 1.13]} rotation={[-0.36, 0, 0]}>
          <boxGeometry args={[0.14, 0.05, 0.04]} />
          <meshStandardMaterial color="#ff2424" emissive="#ff0808" emissiveIntensity={1.25} />
        </mesh>
      ))}
      <TurnSignals position={[0, 1.19, 1.06]} spread={0.24} size={0.036} />

      {/* Sculpted two-piece sport seat */}
      <mesh position={[0, 1.3, 0.18]} castShadow>
        <boxGeometry args={[0.36, 0.13, 0.56]} />
        <meshStandardMaterial color="#15171c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.4, 0.62]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.3, 0.13, 0.42]} />
        <meshStandardMaterial color="#1e2028" roughness={0.85} />
      </mesh>

      <HandlebarAssembly
        handlebarRef={handlebarRef}
        position={[0, 1.54, -0.71]}
        barWidth={0.86}
        mirrorStyle="angular"
        mirrorHeight={0.22}
        dashStyle="digital"
        dashAccent={accent}
      />
      <Footpegs positionY={0.67} positionZ={0.25} spread={0.34} color={accent} />
      <ExhaustMuffler style="angular-sport" rearZ={spec.rearZ} />
      <RearFenderAndPlate rearZ={spec.rearZ} wheelRadius={spec.rearRadius} sport />
    </>
  );
}

export function BikeModelBody({ bikeConfig, handlebarRef }) {
  const spec = getBikeModelSpec(bikeConfig.id);
  const props = {
    paint: bikeConfig.color,
    accent: bikeConfig.accent,
    spec,
    handlebarRef,
  };

  switch (bikeConfig.id) {
    case "underbone-150":
      return <Underbone150Body {...props} />;
    case "urban-125":
      return <Urban125Body {...props} />;
    case "light-125":
      return <Light125Body {...props} />;
    case "tourer-155":
      return <Tourer155Body {...props} />;
    case "trail-160":
      return <Trail160Body {...props} />;
    case "sport-155":
      return <Sport155Body {...props} />;
    default:
      return <Urban125Body {...props} />;
  }
}

export function CompleteBikeMesh({
  bikeConfig,
  handlebarRef,
  frontWheelRef,
  frontSteerRef,
  rearWheelRef,
}) {
  const spec = getBikeModelSpec(bikeConfig.id);

  return (
    <group>
      <BikeModelBody bikeConfig={bikeConfig} handlebarRef={handlebarRef} />

      <group ref={frontSteerRef} position={[0, spec.frontRadius, spec.frontZ]}>
        <MotorcycleWheel
          radius={spec.frontRadius}
          width={spec.frontWidth}
          rimColor={spec.rimColor}
          accentColor={bikeConfig.id === "sport-155" ? bikeConfig.accent : null}
          hasBrakeDisc
          knobby={spec.knobby}
          wheelRef={frontWheelRef}
        />
      </group>

      <MotorcycleWheel
        position={[0, spec.rearRadius, spec.rearZ]}
        radius={spec.rearRadius}
        width={spec.rearWidth}
        rimColor={spec.rimColor}
        accentColor={bikeConfig.id === "sport-155" ? bikeConfig.accent : null}
        hasBrakeDisc={spec.rearDisc}
        knobby={spec.knobby}
        wheelRef={rearWheelRef}
      />
    </group>
  );
}
