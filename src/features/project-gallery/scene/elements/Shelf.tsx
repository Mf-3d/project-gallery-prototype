import * as THREE from "three";
import { Clone, useGLTF } from "@react-three/drei";
import { useEffect, type ReactNode } from "react";
import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";
import { CuboidCollider, RigidBody } from "@react-three/rapier";

const relativeModelPath = "assets/models/project-shop/shelf.glb";

if (!relativeModelPath) {
  throw new Error(`Shelf model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

type ShelfProps = {
  children?: ReactNode;
  position?: [number, number, number];
};

export function Shelf({ children, position = [0, 0, 0] }: ShelfProps): React.JSX.Element {
  const { scene } = useGLTF(modelPath);

  return (
    <RigidBody type="fixed" colliders={false}>
      <group position={position}>
        <Clone object={scene} />

        <CuboidCollider args={[0.96, 0.0412, 0.3]} position={[0, 0, 0]} />

        <CuboidCollider args={[0.8136, 0.065, 0.4]} position={[0, 0, 0]} />

        {children}
      </group>
    </RigidBody>
  );
}
