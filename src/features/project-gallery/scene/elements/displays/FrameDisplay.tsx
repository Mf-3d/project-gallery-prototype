import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";
import { resolveAssetPath } from "../../../../../shared/assets/resolveAssetPath";

type FrameDisplayProps = {
  children?: ReactNode;
};


const relativeModelPath = "assets/models/project-shop/frame.glb";

if (!relativeModelPath) {
  throw new Error(`Frame model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

export function FrameDisplay({ children }: FrameDisplayProps): React.JSX.Element {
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

  return (
    <group position={[0, 0, 0.5]}>
      <primitive object={frame} />
      {children}
    </group>
  );
}
