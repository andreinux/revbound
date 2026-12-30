export function MotorcycleWheel({
  position = [0, 0, 0],
  radius = 0.4,
  width = 0.2,
  rimColor = "#aeb6c0",
  accentColor = null,
  hasBrakeDisc = true,
  discSide = 1,
  knobby = false,
  wheelRef,
}) {
  const rimRadius = radius * 0.6;
  const spokeWidth = Math.max(0.035, radius * 0.095);

  return (
    <group ref={wheelRef} position={position}>
      {/* Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 18]} />
        <meshStandardMaterial
          color={knobby ? "#14161a" : "#171a1f"}
          roughness={knobby ? 0.98 : 0.92}
        />
      </mesh>

      {/* Subtle rounded tire sidewalls */}
      {[-1, 1].map((side) => (
        <mesh
          key={`wall-${side}`}
          position={[side * (width * 0.48), 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <torusGeometry args={[radius * 0.78, width * 0.16, 6, 18]} />
          <meshStandardMaterial color="#1b1e24" roughness={0.94} />
        </mesh>
      ))}

      {/* Alloy rim lip */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius, rimRadius, width + 0.015, 16]} />
        <meshStandardMaterial
          color={rimColor}
          metalness={0.78}
          roughness={0.28}
        />
      </mesh>

      {/* Optional rim accent ring */}
      {accentColor &&
        [-1, 1].map((side) => (
          <mesh
            key={`stripe-${side}`}
            position={[side * (width * 0.51), 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <torusGeometry args={[rimRadius * 0.93, 0.012, 6, 18]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={0.2}
              roughness={0.35}
            />
          </mesh>
        ))}

      {/* Recessed inner barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry
          args={[rimRadius * 0.84, rimRadius * 0.84, width + 0.02, 14]}
        />
        <meshStandardMaterial color="#23272e" metalness={0.5} roughness={0.55} />
      </mesh>

      {/* Cross spokes */}
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle) => (
        <mesh key={angle} rotation={[angle, 0, 0]}>
          <boxGeometry
            args={[width + 0.025, rimRadius * 1.66, spokeWidth]}
          />
          <meshStandardMaterial
            color={rimColor}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Center hub */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, width + 0.05, 12]} />
        <meshStandardMaterial color="#555d68" metalness={0.82} roughness={0.3} />
      </mesh>

      {/* Knobby tread blocks for trail tire */}
      {knobby &&
        Array.from({ length: 10 }, (_, idx) => {
          const theta = (idx / 10) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[0, Math.cos(theta) * radius, Math.sin(theta) * radius]}
              rotation={[theta, 0, 0]}
            >
              <boxGeometry args={[width * 0.92, 0.032, 0.06]} />
              <meshStandardMaterial color="#101216" roughness={1} />
            </mesh>
          );
        })}

      {/* Brake disc */}
      {hasBrakeDisc && (
        <group position={[discSide * (width * 0.56), 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[radius * 0.44, radius * 0.44, 0.016, 16]}
            />
            <meshStandardMaterial
              color="#cfd4da"
              metalness={0.88}
              roughness={0.25}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[radius * 0.24, radius * 0.24, 0.022, 12]}
            />
            <meshStandardMaterial
              color="#434a54"
              metalness={0.75}
              roughness={0.4}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function BrakeCaliper({ position, color = "#30363f" }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.075, 0.13, 0.095]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.4} />
    </mesh>
  );
}

export function FrontFork({
  frontZ,
  wheelRadius,
  spread = 0.125,
  topY = 1.48,
  topZ = -0.68,
  style = "standard",
  color = "#b9c1cb",
}) {
  const dx = 0;
  const dy = topY - wheelRadius;
  const dz = topZ - frontZ;
  const length = Math.hypot(dx, dy, dz);
  const angleX = Math.atan2(dz, dy);
  const midY = (topY + wheelRadius) / 2;
  const midZ = (topZ + frontZ) / 2;

  return (
    <group>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * spread, midY, midZ]}
          rotation={[angleX, 0, 0]}
        >
          {/* Upper stanchion / inverted outer tube */}
          <mesh position={[0, length * 0.18, 0]} castShadow>
            <cylinderGeometry
              args={[
                style === "inverted" ? 0.044 : 0.032,
                style === "inverted" ? 0.044 : 0.032,
                length * 0.56,
                8,
              ]}
            />
            <meshStandardMaterial
              color={style === "inverted" ? color : "#cfd6de"}
              metalness={0.82}
              roughness={0.28}
            />
          </mesh>

          {/* Lower fork leg */}
          <mesh position={[0, -length * 0.22, 0]} castShadow>
            <cylinderGeometry
              args={[
                style === "inverted" ? 0.032 : 0.044,
                style === "inverted" ? 0.03 : 0.04,
                length * 0.56,
                8,
              ]}
            />
            <meshStandardMaterial
              color={style === "inverted" ? "#d5dbe2" : "#3a414b"}
              metalness={0.68}
              roughness={0.38}
            />
          </mesh>

          {/* Rubber gaiters for rugged trail fork */}
          {style === "rugged" &&
            [-0.1, -0.02, 0.06, 0.14].map((offset) => (
              <mesh
                key={offset}
                position={[0, offset * length, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[0.046, 0.015, 6, 10]} />
                <meshStandardMaterial color="#181b20" roughness={0.95} />
              </mesh>
            ))}
        </group>
      ))}
    </group>
  );
}

export function RearSuspension({
  rearZ,
  wheelRadius,
  style = "twin",
  spread = 0.175,
  springColor = "#c9ced6",
  accentColor = null,
}) {
  if (style === "mono") {
    return (
      <group>
        {/* Sport swingarm */}
        {[-1, 1].map((side) => (
          <mesh
            key={`arm-${side}`}
            position={[side * (spread * 0.92), wheelRadius + 0.05, rearZ * 0.6]}
            rotation={[0.08, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.065, 0.1, rearZ * 0.85]} />
            <meshStandardMaterial
              color="#39404a"
              metalness={0.65}
              roughness={0.4}
            />
          </mesh>
        ))}
        {/* Hidden central mono-shock coil */}
        <mesh position={[0, wheelRadius + 0.34, rearZ * 0.48]} rotation={[-0.48, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.46, 10]} />
          <meshStandardMaterial
            color={accentColor ?? "#e34b3f"}
            roughness={0.45}
            metalness={0.35}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Lower swingarm strut */}
          <mesh
            position={[side * (spread * 0.86), wheelRadius + 0.04, rearZ * 0.56]}
            rotation={[0.06, 0, 0]}
          >
            <boxGeometry args={[0.05, 0.08, rearZ * 0.82]} />
            <meshStandardMaterial color="#3c434d" metalness={0.6} />
          </mesh>
          {/* Coil shock */}
          <mesh
            position={[side * spread, wheelRadius + 0.32, rearZ * 0.68]}
            rotation={[0.35, 0, side * 0.08]}
            castShadow
          >
            <cylinderGeometry args={[0.048, 0.048, 0.52, 8]} />
            <meshStandardMaterial
              color={springColor}
              metalness={0.75}
              roughness={0.3}
            />
          </mesh>
          {accentColor && (
            <mesh
              position={[side * spread, wheelRadius + 0.32, rearZ * 0.68]}
              rotation={[0.35, 0, side * 0.08]}
            >
              <cylinderGeometry args={[0.054, 0.054, 0.28, 8]} />
              <meshStandardMaterial color={accentColor} roughness={0.45} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function HandlebarAssembly({
  handlebarRef,
  position = [0, 1.57, -0.72],
  barWidth = 0.9,
  mirrorStyle = "round",
  mirrorHeight = 0.26,
  hasHandguards = false,
  handguardColor = "#242a32",
  dashStyle = "digital",
  dashAccent = "#66d9ff",
}) {
  const gripX = barWidth * 0.47;

  return (
    <group ref={handlebarRef} position={position}>
      {/* Main bar */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, barWidth, 10]} />
        <meshStandardMaterial color="#343a42" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Center riser clamp */}
      <mesh position={[0, -0.05, 0.02]}>
        <boxGeometry args={[0.16, 0.1, 0.12]} />
        <meshStandardMaterial color="#252b33" metalness={0.55} />
      </mesh>

      {/* Dashboard cluster facing rider */}
      <group position={[0, 0.075, -0.11]} rotation={[0.45, 0, 0]}>
        {dashStyle === "twin" ? (
          <group>
            <mesh>
              <boxGeometry args={[0.34, 0.12, 0.06]} />
              <meshStandardMaterial color="#181c22" roughness={0.5} />
            </mesh>
            {[-0.085, 0.085].map((x) => (
              <mesh key={x} position={[x, 0, 0.034]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.048, 0.048, 0.014, 12]} />
                <meshStandardMaterial
                  color="#102030"
                  emissive={dashAccent}
                  emissiveIntensity={0.6}
                />
              </mesh>
            ))}
          </group>
        ) : dashStyle === "round" ? (
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.06, 12]} />
              <meshStandardMaterial color="#242930" metalness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.034]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.012, 12]} />
              <meshStandardMaterial
                color="#142230"
                emissive={dashAccent}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        ) : (
          <group>
            <mesh>
              <boxGeometry args={[0.26, 0.11, 0.05]} />
              <meshStandardMaterial color="#171b21" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.21, 0.075, 0.01]} />
              <meshStandardMaterial
                color="#0f2438"
                emissive={dashAccent}
                emissiveIntensity={0.65}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Grips, brake levers, switches & optional handguards */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Rubber grip */}
          <mesh
            position={[side * gripX, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.044, 0.044, 0.14, 10]} />
            <meshStandardMaterial color="#121417" roughness={0.95} />
          </mesh>

          {/* Switch cube */}
          <mesh position={[side * (gripX - 0.1), 0.005, 0]}>
            <boxGeometry args={[0.075, 0.075, 0.075]} />
            <meshStandardMaterial color="#20252d" roughness={0.65} />
          </mesh>

          {/* Brake lever */}
          <mesh
            position={[side * (gripX - 0.01), -0.01, -0.075]}
            rotation={[0, side * 0.12, 0]}
          >
            <boxGeometry args={[0.13, 0.016, 0.02]} />
            <meshStandardMaterial color="#b9c0c8" metalness={0.85} />
          </mesh>

          {/* Protective handguard (trail) */}
          {hasHandguards && (
            <mesh
              position={[side * (gripX + 0.01), 0.01, -0.08]}
              rotation={[0, side * 0.2, 0]}
            >
              <boxGeometry args={[0.2, 0.11, 0.055]} />
              <meshStandardMaterial color={handguardColor} roughness={0.65} />
            </mesh>
          )}

          {/* Side mirror */}
          <group position={[side * (gripX - 0.09), 0.06, 0.02]}>
            <mesh
              position={[side * 0.02, mirrorHeight * 0.5, 0]}
              rotation={[0, 0, -side * 0.16]}
            >
              <cylinderGeometry args={[0.014, 0.016, mirrorHeight, 6]} />
              <meshStandardMaterial color="#464d57" metalness={0.8} />
            </mesh>

            {mirrorStyle === "round" ? (
              <group position={[side * 0.06, mirrorHeight, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.09, 0.09, 0.032, 12]} />
                  <meshStandardMaterial color="#232830" roughness={0.45} />
                </mesh>
                <mesh
                  position={[0, 0, 0.018]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.074, 0.074, 0.012, 12]} />
                  <meshStandardMaterial
                    color="#aeb8c4"
                    metalness={0.92}
                    roughness={0.12}
                  />
                </mesh>
              </group>
            ) : (
              <group
                position={[side * 0.075, mirrorHeight, 0]}
                rotation={[0, 0, side * 0.12]}
              >
                <mesh>
                  <boxGeometry args={[0.19, 0.105, 0.036]} />
                  <meshStandardMaterial color="#232830" roughness={0.45} />
                </mesh>
                <mesh position={[0, 0, 0.021]}>
                  <boxGeometry args={[0.16, 0.08, 0.01]} />
                  <meshStandardMaterial
                    color="#aeb8c4"
                    metalness={0.92}
                    roughness={0.12}
                  />
                </mesh>
              </group>
            )}
          </group>
        </group>
      ))}
    </group>
  );
}

export function TurnSignals({ position = [0, 1.2, -0.85], spread = 0.28, size = 0.045 }) {
  return (
    <group position={position}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * spread, 0, 0]}>
          {/* Stalk */}
          <mesh position={[-side * 0.04, 0, 0]}>
            <boxGeometry args={[0.08, 0.026, 0.026]} />
            <meshStandardMaterial color="#1f2329" />
          </mesh>
          {/* Amber lens */}
          <mesh>
            <boxGeometry args={[size * 1.6, size, size * 0.9]} />
            <meshStandardMaterial
              color="#ffae2b"
              emissive="#ff8800"
              emissiveIntensity={0.6}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ExhaustMuffler({ style = "compact-commuter", rearZ = 0.85, side = 1 }) {
  const xBase = side * 0.25;

  if (style === "slim-chrome") {
    return (
      <group>
        <mesh position={[xBase, 0.62, rearZ * 0.36]} rotation={[Math.PI / 2 - 0.14, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.052, 0.68, 10]} />
          <meshStandardMaterial color="#8d949d" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh
          position={[xBase + side * 0.03, 0.69, rearZ * 0.88]}
          rotation={[Math.PI / 2 - 0.16, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.068, 0.078, 0.56, 12]} />
          <meshStandardMaterial color="#c4ccd4" metalness={0.9} roughness={0.22} />
        </mesh>
        {/* Heat shield */}
        <mesh
          position={[xBase + side * 0.075, 0.71, rearZ * 0.84]}
          rotation={[-0.16, 0, 0]}
        >
          <boxGeometry args={[0.022, 0.07, 0.34]} />
          <meshStandardMaterial color="#2a2f37" roughness={0.6} />
        </mesh>
        <mesh
          position={[xBase + side * 0.03, 0.73, rearZ * 0.88 + 0.29]}
          rotation={[Math.PI / 2 - 0.16, 0, 0]}
        >
          <cylinderGeometry args={[0.048, 0.048, 0.035, 10]} />
          <meshStandardMaterial color="#1f2329" metalness={0.8} />
        </mesh>
      </group>
    );
  }

  if (style === "mini-stubby") {
    return (
      <group>
        <mesh position={[xBase * 0.92, 0.52, rearZ * 0.34]} rotation={[Math.PI / 2 - 0.08, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.042, 0.52, 8]} />
          <meshStandardMaterial color="#6e7580" metalness={0.78} roughness={0.35} />
        </mesh>
        <mesh
          position={[xBase, 0.55, rearZ * 0.78]}
          rotation={[Math.PI / 2 - 0.08, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.072, 0.08, 0.34, 10]} />
          <meshStandardMaterial color="#2d323a" roughness={0.55} metalness={0.45} />
        </mesh>
        <mesh
          position={[xBase + side * 0.068, 0.56, rearZ * 0.76]}
          rotation={[-0.08, 0, 0]}
        >
          <boxGeometry args={[0.02, 0.06, 0.24]} />
          <meshStandardMaterial color="#b7c0c9" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    );
  }

  if (style === "maxi-touring") {
    return (
      <group>
        <mesh position={[xBase + side * 0.04, 0.64, rearZ * 0.32]} rotation={[Math.PI / 2 - 0.14, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.068, 0.78, 10]} />
          <meshStandardMaterial color="#7d848f" metalness={0.82} roughness={0.32} />
        </mesh>
        <mesh
          position={[xBase + side * 0.09, 0.74, rearZ * 0.85]}
          rotation={[Math.PI / 2 - 0.18, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.095, 0.115, 0.66, 12]} />
          <meshStandardMaterial color="#3c424b" metalness={0.72} roughness={0.35} />
        </mesh>
        {/* Dual chrome touring heat shield */}
        <mesh
          position={[xBase + side * 0.165, 0.76, rearZ * 0.82]}
          rotation={[-0.18, 0, 0]}
        >
          <boxGeometry args={[0.028, 0.115, 0.48]} />
          <meshStandardMaterial color="#d2d9e0" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh
          position={[xBase + side * 0.09, 0.8, rearZ * 0.85 + 0.34]}
          rotation={[Math.PI / 2 - 0.18, 0, 0]}
        >
          <cylinderGeometry args={[0.075, 0.09, 0.05, 12]} />
          <meshStandardMaterial color="#c4ccd4" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  if (style === "high-adventure") {
    return (
      <group>
        <mesh position={[xBase + side * 0.02, 0.72, rearZ * 0.36]} rotation={[Math.PI / 2 - 0.28, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.058, 0.72, 10]} />
          <meshStandardMaterial color="#878d94" metalness={0.75} roughness={0.4} />
        </mesh>
        <mesh
          position={[xBase + side * 0.06, 0.9, rearZ * 0.84]}
          rotation={[Math.PI / 2 - 0.32, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.088, 0.105, 0.52, 10]} />
          <meshStandardMaterial color="#363c42" metalness={0.62} roughness={0.48} />
        </mesh>
        {/* Rugged aluminum guard plate */}
        <mesh
          position={[xBase + side * 0.135, 0.9, rearZ * 0.8]}
          rotation={[-0.32, 0, 0]}
        >
          <boxGeometry args={[0.025, 0.11, 0.38]} />
          <meshStandardMaterial color="#b4bcc4" metalness={0.78} roughness={0.35} />
        </mesh>
        <mesh
          position={[xBase + side * 0.06, 0.985, rearZ * 0.84 + 0.26]}
          rotation={[Math.PI / 2 - 0.32, 0, 0]}
        >
          <cylinderGeometry args={[0.055, 0.072, 0.04, 10]} />
          <meshStandardMaterial color="#1f2328" metalness={0.8} />
        </mesh>
      </group>
    );
  }

  if (style === "angular-sport") {
    return (
      <group>
        <mesh position={[xBase + side * 0.03, 0.64, rearZ * 0.34]} rotation={[Math.PI / 2 - 0.26, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.058, 0.7, 10]} />
          <meshStandardMaterial color="#9aa0a8" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Sculpted hexagonal/angular muffler canister */}
        <mesh
          position={[xBase + side * 0.07, 0.8, rearZ * 0.82]}
          rotation={[Math.PI / 2 - 0.32, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.088, 0.11, 0.56, 6]} />
          <meshStandardMaterial color="#23262c" metalness={0.48} roughness={0.42} />
        </mesh>
        {/* Titanium accent end cap */}
        <mesh
          position={[xBase + side * 0.07, 0.89, rearZ * 0.82 + 0.28]}
          rotation={[Math.PI / 2 - 0.32, 0, 0]}
        >
          <cylinderGeometry args={[0.06, 0.085, 0.075, 6]} />
          <meshStandardMaterial color="#7e8896" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh
          position={[xBase + side * 0.07, 0.905, rearZ * 0.82 + 0.32]}
          rotation={[Math.PI / 2 - 0.32, 0, 0]}
        >
          <cylinderGeometry args={[0.042, 0.042, 0.025, 8]} />
          <meshStandardMaterial color="#14161a" />
        </mesh>
      </group>
    );
  }

  // compact-commuter (default)
  return (
    <group>
      <mesh position={[xBase, 0.62, rearZ * 0.36]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
        <cylinderGeometry args={[0.046, 0.056, 0.66, 10]} />
        <meshStandardMaterial color="#7d848e" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh
        position={[xBase + side * 0.04, 0.67, rearZ * 0.82]}
        rotation={[Math.PI / 2 - 0.12, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.088, 0.105, 0.48, 12]} />
        <meshStandardMaterial color="#2a2f37" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh
        position={[xBase + side * 0.12, 0.68, rearZ * 0.8]}
        rotation={[-0.12, 0, 0]}
      >
        <boxGeometry args={[0.022, 0.09, 0.34]} />
        <meshStandardMaterial color="#aeb6bf" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh
        position={[xBase + side * 0.04, 0.7, rearZ * 0.82 + 0.25]}
        rotation={[Math.PI / 2 - 0.12, 0, 0]}
      >
        <cylinderGeometry args={[0.06, 0.06, 0.032, 10]} />
        <meshStandardMaterial color="#1b1e24" />
      </mesh>
    </group>
  );
}

export function RearFenderAndPlate({ rearZ, wheelRadius, color = "#1f242b", sport = false }) {
  return (
    <group>
      {/* Inner wheel hugger */}
      <mesh
        position={[0, wheelRadius + 0.33, rearZ + (sport ? 0.1 : 0.06)]}
        rotation={[sport ? 0.52 : 0.35, 0, 0]}
      >
        <boxGeometry args={[sport ? 0.22 : 0.26, 0.045, sport ? 0.42 : 0.48]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {/* License plate holder */}
      <mesh
        position={[0, wheelRadius + 0.26, rearZ + (sport ? 0.38 : 0.34)]}
        rotation={[-0.42, 0, 0]}
      >
        <boxGeometry args={[0.2, 0.15, 0.025]} />
        <meshStandardMaterial color="#dfe4ea" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Footpegs({ positionY = 0.66, positionZ = 0.22, spread = 0.34, color = "#3b424c" }) {
  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * spread, positionY, positionZ]}>
          <boxGeometry args={[0.18, 0.045, 0.09]} />
          <meshStandardMaterial color={color} metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
