import * as THREE from "three";
import { Clone, useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import { resolveAssetPath } from "../../../shared/assets/resolveAssetPath";
import { CuboidCollider } from "@react-three/rapier";

const relativeModelPath = "assets/models/standard-display-rack.glb";

if (!relativeModelPath) {
  throw new Error(`Rack model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

export function StandardDisplayRack(): React.JSX.Element {
  const gltf = useGLTF(modelPath);

  useEffect(() => {
    gltf.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
      }
    });
  }, [gltf.scene]);

  return (
    <>
      <Clone object={gltf.scene} />

      {/* BottomFrame */}
      <CuboidCollider args={[1.02, 0.06, 0.45]} position={[0, 0, 0]} />
      {/* Wires */}
      <CuboidCollider args={[0.91375, 2.71375, 0.015]} position={[0, 3.25, 0]} restitution={0.3} />
    </>
  );
}
