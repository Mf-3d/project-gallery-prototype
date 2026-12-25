import { Clone, useGLTF } from "@react-three/drei";
import type { ReactNode } from "react";
import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";

const relativeModelPath = "assets/models/project-shop/hook.glb";

if (!relativeModelPath) {
  throw new Error(`Hook model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

type HookProps = {
  children?: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
};

export function Hook({
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: HookProps): React.JSX.Element {
  const { scene } = useGLTF(modelPath);

  return (
    <group position={position} rotation={rotation}>
      <Clone object={scene} />

      {children}
    </group>
  );
}
