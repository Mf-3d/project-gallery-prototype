import { Clone, useGLTF } from "@react-three/drei";
import type { ReactNode } from "react";

const MODEL_PATH = `${import.meta.env.BASE_URL}/assets/models/project-shop/shelf.glb`;

type ShelfProps = {
  children?: ReactNode;
  position?: [number, number, number];
};

export function Shelf({
  children,
  position = [0, 0, 0],
}: ShelfProps): React.JSX.Element {
  const { scene } = useGLTF(MODEL_PATH);

  return (
    <group position={position}>
      <Clone object={scene} />
      {children}
    </group>
  );
}