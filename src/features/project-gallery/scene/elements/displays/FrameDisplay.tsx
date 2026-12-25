import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";

type FrameDisplayProps = {
  children?: ReactNode;
};

const MODEL_PATH = `${import.meta.env.BASE_URL}/assets/models/project-shop/frame.glb`;

export function FrameDisplay({ children }: FrameDisplayProps): React.JSX.Element {
  const { scene } = useGLTF(MODEL_PATH);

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
