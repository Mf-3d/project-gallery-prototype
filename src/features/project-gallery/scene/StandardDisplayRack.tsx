import * as THREE from "three";
import { Clone, useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { resolveAssetPath } from "../../../shared/assets/resolveAssetPath";
import { CuboidCollider } from "@react-three/rapier";

const relativeModelPath = "assets/models/standard-display-rack.glb";
const modelPath = resolveAssetPath(relativeModelPath);

export function StandardDisplayRack(): React.JSX.Element {
  const gltf = useGLTF(modelPath);

  useMemo(() => {
    gltf.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
      }
    });
  }, [gltf.scene]);

  return (
    <>
      <Clone object={gltf.scene} />
      <CuboidCollider args={[1.02, 0.06, 0.45]} position={[0, 0, 0]} />
    </>
  );
}
