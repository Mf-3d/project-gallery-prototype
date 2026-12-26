import { RigidBody } from "@react-three/rapier";
import { StandardDisplayRack } from "../StandardDisplayRack";
import type { ShopCategory } from "../../data/categories";

type RackProps = {
  category: ShopCategory;
  children?: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
};

export function Rack({
  category,
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: RackProps): React.JSX.Element {
  return (
    <RigidBody type="fixed" colliders={false}>
      <group
        name={`rack-${category}`}
        position={position}
        rotation={rotation}
      >
        <StandardDisplayRack />
        {children}
      </group>
    </RigidBody>
  );
}