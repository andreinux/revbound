import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CompleteBikeMesh } from "./models/bikeModels";

const INITIAL_YAW = Math.PI * 0.68;
const IDLE_SPIN_SPEED = 0.42;

function ShowroomStage({ bike }) {
  const turntableRef = useRef();
  const bikeHolderRef = useRef();
  const settleScaleRef = useRef(0.92);
  const previousBikeIdRef = useRef(bike.id);

  useEffect(() => {
    if (previousBikeIdRef.current !== bike.id) {
      previousBikeIdRef.current = bike.id;
      settleScaleRef.current = 0.9;
    }
  }, [bike.id]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (turntableRef.current) {
      turntableRef.current.rotation.y += IDLE_SPIN_SPEED * dt;
    }

    if (bikeHolderRef.current) {
      settleScaleRef.current = THREE.MathUtils.damp(
        settleScaleRef.current,
        1.0,
        9,
        dt
      );
      const s = settleScaleRef.current;
      bikeHolderRef.current.scale.set(s, s, s);
    }

    state.camera.lookAt(0, 0.98, 0);
  });

  return (
    <group>
      {/* Showroom studio lighting */}
      <ambientLight intensity={0.78} />

      <directionalLight
        position={[4.2, 6.0, 4.5]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <directionalLight
        position={[-4.5, 3.0, -3.5]}
        intensity={0.95}
        color="#a6c8ec"
      />

      <pointLight
        position={[0, 1.4, -2.8]}
        intensity={1.1}
        color={bike.accent}
        distance={7}
      />

      {/* Slowly rotating turntable holding the actual selected motorcycle model */}
      <group ref={turntableRef} rotation={[0, INITIAL_YAW, 0]}>
        <group ref={bikeHolderRef}>
          <CompleteBikeMesh bikeConfig={bike} />
        </group>

        {/* Turntable platform */}
        <mesh position={[0, -0.055, 0]} receiveShadow>
          <cylinderGeometry args={[1.65, 1.72, 0.11, 36]} />
          <meshStandardMaterial
            color="#1b212a"
            metalness={0.55}
            roughness={0.42}
          />
        </mesh>

        {/* Amber showroom accent ring */}
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.56, 1.62, 48]} />
          <meshStandardMaterial
            color="#e8a34b"
            emissive="#e8a34b"
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function GarageBikePreview({ bike }) {
  return (
    <div
      className="bike-preview bike-preview-3d"
      role="img"
      aria-label={`${bike.name} 3D model preview`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: [0, 1.68, 4.35],
          fov: 38,
          near: 0.1,
          far: 30,
        }}
        gl={{ antialias: true, alpha: true }}
      >
        <ShowroomStage bike={bike} />
      </Canvas>
      <div className="bike-preview-badge">LIVE 3D · {bike.category}</div>
    </div>
  );
}
