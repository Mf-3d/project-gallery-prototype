import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useMemo, useRef, type ReactNode } from "react";
import { resolveAssetPath } from "../../../../../shared/assets/resolveAssetPath";
import { CuboidCollider, RapierRigidBody, RigidBody } from "@react-three/rapier";

type FrameDisplayProps = {
  children?: ReactNode;
  isDestroyerMode?: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
};

const relativeModelPath = "assets/models/project-shop/frame.glb";

if (!relativeModelPath) {
  throw new Error(`Frame model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

export function FrameDisplay({
  children,
  isDestroyerMode,
  position,
  rotation,
}: FrameDisplayProps): React.JSX.Element {
  const { scene } = useGLTF(modelPath);
  const rigidBodyRef = useRef<RapierRigidBody>(null);

  const frame = useMemo(() => {
    const clonedScene = scene.clone();

    clonedScene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      object.material = Array.isArray(object.material)
        ? object.material.map((material) => material.clone())
        : object.material.clone();
    });

    return clonedScene;
  }, [scene]);

  return (
    <RigidBody
      ref={rigidBodyRef}
      type="fixed"
      colliders={false}
      position={position}
      rotation={rotation}
      enabledRotations={[true, true, true]}
    >
      <group position={[0, 0, 0.5]}>
        <mesh
          position={[0, 0, 0]}
          onClick={(event) => {
            if (!isDestroyerMode) return;

            event.stopPropagation();

            const body = rigidBodyRef.current;
            if (!body) return;

            body.setBodyType(0, true);

            // ランダムな水平方向
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.8 + Math.random() * 0.5;

            body.setLinvel(
              {
                x: Math.cos(angle) * speed,
                y: 0.2,
                z: Math.sin(angle) * speed,
              },
              true
            );

            // ランダムな回転
            const rotationDirection = Math.random() < 0.5 ? -1 : 1;

            body.setAngvel(
              {
                x: (Math.random() - 0.5) * 1.5,
                y: (Math.random() - 0.5) * 1.5,
                z: rotationDirection * (1.2 + Math.random() * 1.2),
              },
              true
            );
          }}
        >
          <boxGeometry args={[1.1, 1, 0.1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <primitive object={frame} />
        {children}
      </group>

      {isDestroyerMode && (
        <CuboidCollider args={[0.55, 0.5, 0.08]} position={[0, 0, 0.5]} restitution={0.5} />
      )}
    </RigidBody>
  );
}
