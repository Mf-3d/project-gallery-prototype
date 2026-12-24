import { useMemo } from "react";
import * as THREE from "three";

function createOutlineMaterial(): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({
    color: "#35D9FF",
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
  });

  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
        #include <begin_vertex>
        transformed += normalize(normal) * 0.02;
      `
    );
  };

  return material;
}

export function ProductOutline({
  scene,
}: {
  scene: THREE.Object3D;
}): React.JSX.Element {
  const outlineScene = useMemo(() => {
    const outline = scene.clone(true);

    outline.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      object.material = createOutlineMaterial();
      object.raycast = () => {};
      object.renderOrder = 1;
      object.frustumCulled = false;
    });

    return outline;
  }, [scene]);

  return <primitive object={outlineScene} />;
}