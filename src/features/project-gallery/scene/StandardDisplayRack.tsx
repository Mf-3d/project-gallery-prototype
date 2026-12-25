import * as THREE from "three";
import { Clone, useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import { resolveAssetPath } from "../../../shared/assets/resolveAssetPath";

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

  return <Clone object={gltf.scene} />;
}
