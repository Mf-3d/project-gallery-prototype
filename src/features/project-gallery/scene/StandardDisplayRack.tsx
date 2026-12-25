import * as THREE from "three";
import { Clone, useGLTF } from "@react-three/drei";
import { useEffect } from "react";

const MODEL_PATH = `${import.meta.env.BASE_URL}/assets/models/standard-display-rack.glb`;

export function StandardDisplayRack(): React.JSX.Element {
  const gltf = useGLTF(MODEL_PATH);

  useEffect(() => {
    gltf.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
      }
    });
  }, [gltf.scene]);

  return <Clone object={gltf.scene} />;
}
