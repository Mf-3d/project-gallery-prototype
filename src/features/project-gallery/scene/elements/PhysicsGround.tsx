import { CuboidCollider, RigidBody } from "@react-three/rapier";

export function PhysicsGround(): React.JSX.Element {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[30, 0.05, 30]} position={[0, -0.05, 0]} restitution={0.5} />
    </RigidBody>
  );
}
