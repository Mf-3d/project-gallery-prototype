import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { resolveAssetPath } from "../../../../../shared/assets/resolveAssetPath";
import { PhysicsExhibit, type PhysicsExhibitHandle } from "../PsysicsExhibit";

type FrameDisplayProps = {
  children?: ReactNode;
  isDestroyerMode?: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  onRegisterDestroy?: (destroy: () => void) => () => void;
};

const relativeModelPath = "assets/models/project-shop/frame.glb";

if (!relativeModelPath) {
  throw new Error(`Frame model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

export function FrameDisplay({
  children,
  isDestroyerMode = false,
  position,
  rotation,
  onRegisterDestroy,
}: FrameDisplayProps): React.JSX.Element {
  const exhibitRef = useRef<PhysicsExhibitHandle>(null);

  const { scene } = useGLTF(modelPath);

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

  useEffect(() => {
    onRegisterDestroy?.(() => {
      exhibitRef.current?.destroy();
    });
  }, [onRegisterDestroy]);

  return (
    <PhysicsExhibit
      ref={exhibitRef}
      position={position}
      rotation={rotation}
      isDestroyerMode={isDestroyerMode ?? false}
      colliderSize={[0.55, 0.5, 0.08]}
      colliderPosition={[0, 0, 0.5]}
      restitution={0.5}
    >
      <group position={[0, 0, 0.5]}>
        <primitive object={frame} />
        {children}
      </group>
    </PhysicsExhibit>
  );
}
