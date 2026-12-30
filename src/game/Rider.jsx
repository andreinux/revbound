import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getRiderPose } from "./models/riderPose";
import { createJerseyTexture } from "./models/jerseyTexture";

const SKIN_COLOR = "#b57f5d";
const SKIN_SHADOW_COLOR = "#9f6b4a";
const HAIR_COLOR = "#161314";
const JERSEY_CREAM = "#ede7da";
const JERSEY_NAVY = "#1c2738";
const JERSEY_AMBER = "#e39738";
const PANTS_COLOR = "#20242a";
const PANTS_DETAIL = "#171a1f";
const SOCK_COLOR = "#ebe6dc";
const SHOE_UPPER = "#262c34";
const SHOE_SOLE = "#ebe8e1";

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const SCRATCH = {
  shoulder: new THREE.Vector3(),
  grip: new THREE.Vector3(),
  elbow: new THREE.Vector3(),
  sleeveEnd: new THREE.Vector3(),
  wrist: new THREE.Vector3(),
  dir: new THREE.Vector3(),
  mid: new THREE.Vector3(),
  quat: new THREE.Quaternion(),
};

function orientLimbMesh(mesh, start, end, tempDir, tempMid, tempQuat) {
  tempDir.subVectors(end, start);
  const length = tempDir.length();
  if (length < 0.001) return;

  tempMid.addVectors(start, end).multiplyScalar(0.5);
  tempDir.multiplyScalar(1 / length);
  tempQuat.setFromUnitVectors(UP_AXIS, tempDir);

  mesh.position.copy(tempMid);
  mesh.quaternion.copy(tempQuat);
  mesh.scale.set(1, length, 1);
}

function StaticLimb({ start, end, radiusTop, radiusBottom, color, roughness = 0.9 }) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      UP_AXIS,
      dir.clone().normalize()
    );
    return { midpoint: mid, quaternion: quat, length: len };
  }, [start, end]);

  return (
    <mesh position={midpoint} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radiusTop, radiusBottom, length, 10]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

/**
 * Bare head, sculpted face, ears, jaw, eyebrows, eyes, nose, lips,
 * and short dark textured Filipino-inspired hairstyle (no helmet).
 */
function RiderHead() {
  return (
    <group position={[0, 0.56, -0.02]}>
      {/* Natural neck & collar shadow */}
      <mesh position={[0, -0.145, 0.02]} rotation={[0.08, 0, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.082, 0.14, 10]} />
        <meshStandardMaterial color={SKIN_SHADOW_COLOR} roughness={0.82} />
      </mesh>

      {/* Cranium (slightly taller & deeper than a ball for human proportions) */}
      <mesh position={[0, 0.02, 0.0]} scale={[0.92, 1.06, 0.98]} castShadow>
        <sphereGeometry args={[0.142, 18, 16]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.76} />
      </mesh>

      {/* Sculpted jaw / chin */}
      <mesh position={[0, -0.068, -0.042]} scale={[0.88, 0.85, 0.92]} castShadow>
        <sphereGeometry args={[0.095, 14, 12]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.105, -0.085]} scale={[1, 0.72, 0.8]}>
        <sphereGeometry args={[0.046, 10, 8]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.76} />
      </mesh>

      {/* Ears */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.132, 0.008, 0.005]}
          rotation={[0, -side * 0.2, 0]}
        >
          <mesh scale={[0.45, 1.05, 0.72]}>
            <sphereGeometry args={[0.042, 10, 8]} />
            <meshStandardMaterial color={SKIN_SHADOW_COLOR} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Nose bridge & tip */}
      <mesh position={[0, -0.005, -0.132]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.032, 0.062, 0.042]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.032, -0.145]} scale={[1.15, 0.85, 0.95]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color={SKIN_SHADOW_COLOR} roughness={0.78} />
      </mesh>

      {/* Eyes & eyebrows */}
      {[-1, 1].map((side) => (
        <group key={`eye-${side}`}>
          {/* Sclera */}
          <mesh position={[side * 0.048, 0.022, -0.123]}>
            <sphereGeometry args={[0.021, 10, 8]} />
            <meshStandardMaterial color="#ece8df" roughness={0.35} />
          </mesh>
          {/* Dark brown iris */}
          <mesh position={[side * 0.048, 0.022, -0.14]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color="#231812" roughness={0.2} />
          </mesh>
          {/* Eyebrow */}
          <mesh
            position={[side * 0.049, 0.052, -0.126]}
            rotation={[0, -side * 0.2, -side * 0.08]}
          >
            <boxGeometry args={[0.052, 0.014, 0.02]} />
            <meshStandardMaterial color={HAIR_COLOR} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Natural lips / mouth */}
      <mesh position={[0, -0.072, -0.127]} scale={[1.35, 0.45, 0.6]}>
        <sphereGeometry args={[0.024, 10, 8]} />
        <meshStandardMaterial color="#8c5947" roughness={0.78} />
      </mesh>

      {/* Short, dark textured Filipino-inspired hairstyle (tapered sides, layered top crop) */}
      <group>
        {/* Main hair cap sitting cleanly over upper cranium & nape */}
        <mesh position={[0, 0.068, 0.018]} scale={[0.98, 0.88, 1.04]} castShadow>
          <sphereGeometry args={[0.142, 16, 14]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.86} />
        </mesh>

        {/* Back nape taper */}
        <mesh position={[0, -0.005, 0.095]} scale={[0.96, 1.05, 0.68]} castShadow>
          <sphereGeometry args={[0.115, 12, 10]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.88} />
        </mesh>

        {/* Tapered sideburns */}
        {[-1, 1].map((side) => (
          <mesh
            key={`sideburn-${side}`}
            position={[side * 0.118, 0.02, -0.02]}
            rotation={[0, 0, -side * 0.12]}
          >
            <boxGeometry args={[0.026, 0.095, 0.065]} />
            <meshStandardMaterial color={HAIR_COLOR} roughness={0.88} />
          </mesh>
        ))}

        {/* Layered forward-swept fringe & textured crown tufts */}
        <mesh position={[-0.04, 0.115, -0.092]} rotation={[0.45, 0.25, 0.16]} castShadow>
          <boxGeometry args={[0.075, 0.055, 0.11]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.86} />
        </mesh>
        <mesh position={[0.038, 0.12, -0.095]} rotation={[0.48, -0.22, -0.14]} castShadow>
          <boxGeometry args={[0.078, 0.058, 0.11]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.155, -0.015]} rotation={[0.22, 0.08, 0.06]} castShadow>
          <boxGeometry args={[0.19, 0.065, 0.18]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.86} />
        </mesh>
        <mesh position={[0.05, 0.148, 0.04]} rotation={[-0.18, -0.2, -0.15]}>
          <boxGeometry args={[0.11, 0.055, 0.14]} />
          <meshStandardMaterial color={HAIR_COLOR} roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Oversized graphic Filipino streetwear jersey with custom canvas graphics
 * (NAGA 05 back, REVBOUND 05 front, ribbed navy/amber collar & hem trim).
 */
function StreetwearJersey({ frontTexture, backTexture }) {
  return (
    <group>
      {/* Relaxed boxy jersey body */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.56, 0.255]} />
        <meshStandardMaterial color={JERSEY_CREAM} roughness={0.88} />
      </mesh>

      {/* Back graphic panel (prominent in third-person view) */}
      <mesh position={[0, 0.16, 0.13]}>
        <planeGeometry args={[0.435, 0.555]} />
        <meshStandardMaterial map={backTexture} roughness={0.88} />
      </mesh>

      {/* Front graphic panel */}
      <mesh position={[0, 0.16, -0.13]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.435, 0.555]} />
        <meshStandardMaterial map={frontTexture} roughness={0.88} />
      </mesh>

      {/* Slightly rounded shoulder drape & loose shoulder seams */}
      {[-1, 1].map((side) => (
        <mesh
          key={`shoulder-${side}`}
          position={[side * 0.22, 0.36, 0]}
          scale={[0.82, 0.9, 1.05]}
          castShadow
        >
          <sphereGeometry args={[0.115, 12, 10]} />
          <meshStandardMaterial color={JERSEY_CREAM} roughness={0.88} />
        </mesh>
      ))}

      {/* Ribbed navy/amber V-neck collar */}
      <mesh position={[0, 0.435, 0.0]} rotation={[0.1, 0, 0]}>
        <cylinderGeometry args={[0.115, 0.125, 0.048, 16]} />
        <meshStandardMaterial color={JERSEY_NAVY} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.446, -0.01]} rotation={[0.12, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.02, 16]} />
        <meshStandardMaterial color={JERSEY_AMBER} roughness={0.8} />
      </mesh>

      {/* Oversized bottom hem overhang + navy/amber/crimson stripe band */}
      <mesh position={[0, -0.13, 0]} castShadow>
        <boxGeometry args={[0.465, 0.065, 0.28]} />
        <meshStandardMaterial color={JERSEY_CREAM} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.145, 0]}>
        <boxGeometry args={[0.47, 0.025, 0.285]} />
        <meshStandardMaterial color={JERSEY_NAVY} roughness={0.88} />
      </mesh>

      {/* Subtle side athletic paneling matching canvas texture edges */}
      {[-1, 1].map((side) => (
        <mesh key={`side-${side}`} position={[side * 0.222, 0.16, 0]}>
          <boxGeometry args={[0.022, 0.55, 0.256]} />
          <meshStandardMaterial color={JERSEY_NAVY} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Low-top retro streetwear sneaker with sculpted rubber sole, dark upper, and accent stripe.
 */
function StreetSneaker({ position }) {
  return (
    <group position={position} rotation={[0.14, 0, 0]}>
      {/* White rubber midsole */}
      <mesh position={[0, -0.032, -0.035]} castShadow>
        <boxGeometry args={[0.14, 0.048, 0.285]} />
        <meshStandardMaterial color={SHOE_SOLE} roughness={0.68} />
      </mesh>
      {/* Rounded front outsole toe */}
      <mesh position={[0, -0.032, -0.17]} scale={[1.0, 0.7, 0.75]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color={SHOE_SOLE} roughness={0.68} />
      </mesh>
      {/* Dark upper */}
      <mesh position={[0, 0.018, -0.02]} castShadow>
        <boxGeometry args={[0.128, 0.075, 0.22]} />
        <meshStandardMaterial color={SHOE_UPPER} roughness={0.82} />
      </mesh>
      {/* Rounded vamp / toe box */}
      <mesh position={[0, 0.008, -0.13]} scale={[0.92, 0.62, 0.9]}>
        <sphereGeometry args={[0.068, 10, 8]} />
        <meshStandardMaterial color={SHOE_UPPER} roughness={0.82} />
      </mesh>
      {/* Accent heel tab */}
      <mesh position={[0, 0.032, 0.085]}>
        <boxGeometry args={[0.118, 0.045, 0.025]} />
        <meshStandardMaterial color={JERSEY_AMBER} roughness={0.65} />
      </mesh>
      {/* Cream side stripes */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.066, 0.015, -0.03]}
          rotation={[0.2, 0, 0]}
        >
          <boxGeometry args={[0.012, 0.02, 0.12]} />
          <meshStandardMaterial color={JERSEY_CREAM} roughness={0.65} />
        </mesh>
      ))}
      {/* Laces / tongue hint */}
      <mesh position={[0, 0.056, -0.035]} rotation={[0.45, 0, 0]}>
        <boxGeometry args={[0.072, 0.018, 0.09]} />
        <meshStandardMaterial color="#e8e4dc" roughness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * Hand gripping a motorcycle handlebar with curved palm, fingers, and tucked thumb.
 */
function HandGrip({ side }) {
  return (
    <group>
      {/* Palm */}
      <mesh position={[0, 0.018, 0.02]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.078, 0.052, 0.086]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.78} />
      </mesh>
      {/* Four wrapped fingers over the grip */}
      {[-0.027, -0.009, 0.009, 0.027].map((xOff, idx) => (
        <mesh
          key={idx}
          position={[xOff, 0.022, -0.03]}
          rotation={[0.78, 0, 0]}
        >
          <capsuleGeometry args={[0.011, 0.038, 4, 6]} />
          <meshStandardMaterial color={SKIN_SHADOW_COLOR} roughness={0.8} />
        </mesh>
      ))}
      {/* Thumb tucked inward */}
      <mesh
        position={[-side * 0.044, -0.01, -0.01]}
        rotation={[0.45, side * 0.35, side * 0.6]}
      >
        <capsuleGeometry args={[0.012, 0.032, 4, 6]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.78} />
      </mesh>
    </group>
  );
}

export default function Rider({
  firstPerson = false,
  bikeConfig,
  physicsRef,
}) {
  const pose = getRiderPose(bikeConfig?.id);

  const frontTexture = useMemo(() => createJerseyTexture("front"), []);
  const backTexture = useMemo(() => createJerseyTexture("back"), []);

  useEffect(() => {
    return () => {
      frontTexture.dispose();
      backTexture.dispose();
    };
  }, [frontTexture, backTexture]);

  // Refs for dynamic two-bone arm tracking so hands stay locked on moving handlebars.
  const leftSleeveRef = useRef();
  const leftUpperArmRef = useRef();
  const leftForearmRef = useRef();
  const leftElbowRef = useRef();
  const leftHandRef = useRef();
  const leftWatchRef = useRef();

  const rightSleeveRef = useRef();
  const rightUpperArmRef = useRef();
  const rightForearmRef = useRef();
  const rightElbowRef = useRef();
  const rightHandRef = useRef();

  // Compute torso shoulder coordinates in bike-local space.
  const torsoOffsetY = pose.hipY + 0.28;
  const torsoOffsetZ = pose.hipZ - 0.12;

  useFrame(() => {
    const barAngle = physicsRef?.current?.handlebarAngle ?? 0;
    const cosA = Math.cos(barAngle);
    const sinA = Math.sin(barAngle);

    const sinLean = Math.sin(pose.torsoLean);
    const cosLean = Math.cos(pose.torsoLean);
    // Shoulder local offset relative to torso group origin: (±0.23, 0.35, -0.02)
    const shLocalY = 0.35;
    const shLocalZ = -0.02;
    const shWorldY = torsoOffsetY + shLocalY * cosLean - shLocalZ * sinLean;
    const shWorldZ = torsoOffsetZ + shLocalY * sinLean + shLocalZ * cosLean;

    const updateSide = (
      side,
      sleeveMesh,
      upperArmMesh,
      forearmMesh,
      elbowMesh,
      handGroup,
      watchMesh
    ) => {
      const { shoulder, grip, elbow, sleeveEnd, wrist, dir, mid, quat } =
        SCRATCH;

      shoulder.set(side * 0.23, shWorldY, shWorldZ);

      // Grip rotates accurately with handlebar yaw around (0, barY, barZ).
      const localGripX = side * pose.gripX;
      grip.set(
        localGripX * cosA,
        pose.barY,
        pose.barZ - localGripX * sinA
      );

      // Natural relaxed bent elbow flaring slightly outward & down.
      elbow
        .addVectors(shoulder, grip)
        .multiplyScalar(0.5);
      elbow.x += side * pose.elbowOut;
      elbow.y -= pose.elbowDrop;
      elbow.z += 0.06;

      // Loose oversized jersey short sleeve covers upper ~46% of upper arm.
      sleeveEnd.lerpVectors(shoulder, elbow, 0.56);

      // Slight pullback from grip center to wrist joint.
      wrist.lerpVectors(elbow, grip, 0.9);

      if (sleeveMesh) {
        orientLimbMesh(sleeveMesh, shoulder, sleeveEnd, dir, mid, quat);
      }
      if (upperArmMesh) {
        orientLimbMesh(upperArmMesh, sleeveEnd, elbow, dir, mid, quat);
      }
      if (elbowMesh) {
        elbowMesh.position.copy(elbow);
      }
      if (forearmMesh) {
        orientLimbMesh(forearmMesh, elbow, wrist, dir, mid, quat);
      }
      if (handGroup) {
        handGroup.position.copy(grip);
        handGroup.rotation.set(0, barAngle, 0);
      }
      if (watchMesh) {
        watchMesh.position.lerpVectors(elbow, wrist, 0.82);
        dir.subVectors(wrist, elbow).normalize();
        quat.setFromUnitVectors(UP_AXIS, dir);
        watchMesh.quaternion.copy(quat);
      }
    };

    updateSide(
      -1,
      leftSleeveRef.current,
      leftUpperArmRef.current,
      leftForearmRef.current,
      leftElbowRef.current,
      leftHandRef.current,
      leftWatchRef.current
    );
    updateSide(
      1,
      rightSleeveRef.current,
      rightUpperArmRef.current,
      rightForearmRef.current,
      rightElbowRef.current,
      rightHandRef.current,
      null
    );
  });

  const hipStartLeft = [-0.145, pose.hipY - 0.03, pose.hipZ + 0.02];
  const hipStartRight = [0.145, pose.hipY - 0.03, pose.hipZ + 0.02];
  const kneePosLeft = [-pose.kneeX, pose.kneeY, pose.kneeZ];
  const kneePosRight = [pose.kneeX, pose.kneeY, pose.kneeZ];
  const anklePosLeft = [-pose.footX, pose.footY + 0.08, pose.footZ];
  const anklePosRight = [pose.footX, pose.footY + 0.08, pose.footZ];

  return (
    <group>
      {/* Head, face, hair, jersey torso, hips, legs & sneakers (hidden in first-person POV) */}
      {!firstPerson && (
        <>
          {/* Seated torso group leaning naturally into the ride posture */}
          <group
            position={[0, torsoOffsetY, torsoOffsetZ]}
            rotation={[pose.torsoLean, 0, 0]}
          >
            <StreetwearJersey
              frontTexture={frontTexture}
              backTexture={backTexture}
            />
            <RiderHead />
          </group>

          {/* Pelvis / relaxed dark pants seat */}
          <mesh
            position={[0, pose.hipY - 0.01, pose.hipZ + 0.03]}
            scale={[1.05, 0.72, 0.88]}
            castShadow
          >
            <sphereGeometry args={[0.2, 14, 12]} />
            <meshStandardMaterial color={PANTS_COLOR} roughness={0.94} />
          </mesh>

          {/* Both legs: relaxed thighs, knees, cargo pockets, tapered calves, socks, sneakers */}
          {[
            { hip: hipStartLeft, knee: kneePosLeft, ankle: anklePosLeft, side: -1 },
            { hip: hipStartRight, knee: kneePosRight, ankle: anklePosRight, side: 1 },
          ].map(({ hip, knee, ankle, side }) => (
            <group key={`leg-${side}`}>
              {/* Relaxed thigh (tapers from hip toward knee) */}
              <StaticLimb
                start={hip}
                end={knee}
                radiusTop={0.096}
                radiusBottom={0.118}
                color={PANTS_COLOR}
                roughness={0.94}
              />

              {/* Cargo pocket flap on outer thigh */}
              <mesh
                position={[
                  (hip[0] + knee[0]) * 0.5 + side * 0.095,
                  (hip[1] + knee[1]) * 0.5,
                  (hip[2] + knee[2]) * 0.5,
                ]}
                rotation={[-0.6, 0, side * 0.14]}
              >
                <boxGeometry args={[0.04, 0.14, 0.16]} />
                <meshStandardMaterial color={PANTS_DETAIL} roughness={0.95} />
              </mesh>

              {/* Rounded knee joint */}
              <mesh position={knee} castShadow>
                <sphereGeometry args={[0.098, 12, 10]} />
                <meshStandardMaterial color={PANTS_COLOR} roughness={0.94} />
              </mesh>

              {/* Lower leg / jogger calf (tapers from knee down to ankle cuff) */}
              <StaticLimb
                start={knee}
                end={ankle}
                radiusTop={0.068}
                radiusBottom={0.094}
                color={PANTS_COLOR}
                roughness={0.94}
              />

              {/* Ribbed jogger ankle cuff */}
              <mesh position={ankle}>
                <cylinderGeometry args={[0.072, 0.068, 0.055, 10]} />
                <meshStandardMaterial color={PANTS_DETAIL} roughness={0.96} />
              </mesh>

              {/* Hint of crew sock */}
              <mesh position={[ankle[0], ankle[1] - 0.042, ankle[2]]}>
                <cylinderGeometry args={[0.058, 0.058, 0.04, 10]} />
                <meshStandardMaterial color={SOCK_COLOR} roughness={0.9} />
              </mesh>

              {/* Streetwear sneaker resting cleanly on footpeg / floorboard */}
              <StreetSneaker
                position={[side * pose.footX, pose.footY, pose.footZ]}
              />
            </group>
          ))}
        </>
      )}

      {/* Arms, loose jersey sleeves, elbows, wristwatch, hands & fingers (always visible, POV too!) */}
      {[
        {
          side: -1,
          sleeveRef: leftSleeveRef,
          upperRef: leftUpperArmRef,
          elbowRef: leftElbowRef,
          forearmRef: leftForearmRef,
          handRef: leftHandRef,
          watchRef: leftWatchRef,
        },
        {
          side: 1,
          sleeveRef: rightSleeveRef,
          upperRef: rightUpperArmRef,
          elbowRef: rightElbowRef,
          forearmRef: rightForearmRef,
          handRef: rightHandRef,
          watchRef: null,
        },
      ].map(
        ({ side, sleeveRef, upperRef, elbowRef, forearmRef, handRef, watchRef }) => (
          <group key={`arm-${side}`}>
            {/* Loose short jersey sleeve */}
            <mesh ref={sleeveRef} castShadow>
              <cylinderGeometry args={[0.094, 0.088, 1, 12]} />
              <meshStandardMaterial color={JERSEY_CREAM} roughness={0.88} />
            </mesh>

            {/* Upper bare arm emerging from sleeve (tapers slightly toward elbow) */}
            <mesh ref={upperRef} castShadow>
              <cylinderGeometry args={[0.06, 0.069, 1, 10]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.78} />
            </mesh>

            {/* Rounded elbow joint */}
            <mesh ref={elbowRef} castShadow>
              <sphereGeometry args={[0.062, 10, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.78} />
            </mesh>

            {/* Bare forearm tapering naturally to the wrist */}
            <mesh ref={forearmRef} castShadow>
              <cylinderGeometry args={[0.048, 0.06, 1, 10]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.78} />
            </mesh>

            {/* Casual wristwatch on left wrist */}
            {watchRef && (
              <mesh ref={watchRef}>
                <cylinderGeometry args={[0.053, 0.053, 0.036, 10]} />
                <meshStandardMaterial
                  color="#262b33"
                  metalness={0.55}
                  roughness={0.35}
                />
              </mesh>
            )}

            {/* Hand gripping handlebar */}
            <group ref={handRef}>
              <HandGrip side={side} />
            </group>
          </group>
        )
      )}
    </group>
  );
}
