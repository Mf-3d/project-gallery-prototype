import { Clone, useGLTF } from "@react-three/drei";
import type { ReactNode } from "react";
import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";

const relativeModelPath = "assets/models/project-shop/shelf.glb";

if (!relativeModelPath) {
  throw new Error(`Shelf model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

type ShelfProps = {
  children?: ReactNode;
  position?: [number, number, number];
};

export function Shelf({
  children,
  position = [0, 0, 0],
}: ShelfProps): React.JSX.Element {
  const { scene } = useGLTF(modelPath);

  return (
    <group position={position}>
      <Clone object={scene} />
      {children}
    </group>
  );
}