import { Clone, useGLTF } from "@react-three/drei";
import type { ReactNode } from "react";

const MODEL_PATH = `${import.meta.env.BASE_URL}/assets/models/project-shop/hook.glb`;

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
  const { scene } = useGLTF(MODEL_PATH);

  return (
    <group position={position} rotation={rotation}>
      <Clone object={scene} />

      {children}
    </group>
  );
}
