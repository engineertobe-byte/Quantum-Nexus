import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

interface BlochSphereProps {
  coords: { x: number; y: number; z: number };
  visualState: "zero" | "one" | "super";
}

const COLORS = {
  zero: "#00d4ff",
  one: "#ff9f43",
  super: "#a855f7",
};

function StateArrow({
  coords,
  color,
}: {
  coords: { x: number; y: number; z: number };
  color: string;
}) {
  const arrowRef = useRef<THREE.Group>(null);
  const target = useRef(new THREE.Vector3(coords.x, coords.z, coords.y));

  useFrame(() => {
    if (!arrowRef.current) return;
    target.current.set(coords.x, coords.z, coords.y);
    arrowRef.current.position.lerp(target.current, 0.08);
  });

  const dir = new THREE.Vector3(coords.x, coords.z, coords.y);
  if (dir.length() < 0.01) dir.set(0, 1, 0);
  dir.normalize();

  return (
    <group ref={arrowRef} position={[coords.x, coords.z, coords.y]}>
      <mesh rotation={new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir
        )
      )}>
        <cylinderGeometry args={[0.015, 0.015, 0.7, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir
        )
      )}>
        <coneGeometry args={[0.05, 0.15, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function SphereScene({
  coords,
  visualState,
}: {
  coords: { x: number; y: number; z: number };
  visualState: "zero" | "one" | "super";
}) {
  const groupRef = useRef<THREE.Group>(null);
  const color = COLORS[visualState];

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#12121a"
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[1.01, 32, 32]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.005, 8, 64]} />
        <meshBasicMaterial color="#64748b" transparent opacity={0.4} />
      </mesh>

      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([-1.3, 0, 0, 1.3, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ef4444" />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, -1.3, 0, 0, 1.3, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#22c55e" />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, -1.3, 0, 0, 1.3]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#3b82f6" />
      </line>

      <StateArrow coords={coords} color={color} />

      <Text position={[0, 1.25, 0]} fontSize={0.12} color="#00d4ff" anchorX="center">
        |0⟩
      </Text>
      <Text position={[0, -1.25, 0]} fontSize={0.12} color="#ff9f43" anchorX="center">
        |1⟩
      </Text>
    </group>
  );
}

export function BlochSphere({ coords, visualState }: BlochSphereProps) {
  return (
    <Canvas
      camera={{ position: [2.2, 1.5, 2.2], fov: 45 }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={0.8} />
      <SphereScene coords={coords} visualState={visualState} />
    </Canvas>
  );
}
