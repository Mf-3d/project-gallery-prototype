import { RapierRigidBody, RigidBody, useRevoluteJoint } from "@react-three/rapier";
import { StandardDisplayRack } from "../StandardDisplayRack";
import type { ShopCategory } from "../../data/categories";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";

type RackProps = {
  category: ShopCategory;
  children?: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  isShakeable?: boolean;
  onShakeThreshold?: () => void;
  isDestroyerMode?: boolean;
};

export function Rack({
  category,
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isShakeable = false,
  onShakeThreshold,
  isDestroyerMode,
}: RackProps): React.JSX.Element {
  if (isShakeable) {
    return (
      <ShakeableRack
        category={category}
        position={position}
        rotation={rotation}
        onShakeThreshold={onShakeThreshold}
        isDestroyerMode={isDestroyerMode}
      >
        {children}
      </ShakeableRack>
    );
  }

  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={rotation}>
      <group name={`rack-${category}`}>
        <StandardDisplayRack />
        {children}
      </group>
    </RigidBody>
  );
}

function ShakeableRack({
  category,
  children,
  position,
  rotation,
  onShakeThreshold,
  isDestroyerMode,
}: RackProps): React.JSX.Element {
  const anchorRef = useRef<RapierRigidBody>(null!);
  const rackRef = useRef<RapierRigidBody>(null!);
  const shakeCountRef = useRef(0);
  const shakeStrengthRef = useRef(12);
  const RELEASE_THRESHOLD = 5;

  useEffect(() => {
    if (!isDestroyerMode) {
      shakeCountRef.current = 0;
      shakeStrengthRef.current = 12;

      if (rackRef.current) {
        rackRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
        rackRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
    }
  }, [isDestroyerMode]);

  useFrame(() => {
    const rack = rackRef.current;
    if (!rack) return;

    const angularVelocity = rack.angvel();

    const rotation = rack.rotation();

    // 現在のZ軸回転角度
    const angle = Math.atan2(
      2 * (rotation.w * rotation.z + rotation.x * rotation.y),
      1 - 2 * (rotation.y * rotation.y + rotation.z * rotation.z)
    );

    // 中央に戻すバネの力
    const springStrength = 35;
    const damping = 8;

    const torque = -angle * springStrength - angularVelocity.z * damping;

    rack.addTorque({ x: 0, y: 0, z: torque }, true);
  });

  return (
    <>
      <RigidBody
        ref={anchorRef}
        type="fixed"
        colliders={false}
        position={position}
        rotation={rotation}
      />

      <RigidBody
        ref={rackRef}
        type={isDestroyerMode ? "dynamic" : "fixed"}
        colliders={false}
        position={position}
        rotation={rotation}
        angularDamping={8}
        gravityScale={0}
      >
        <group
          name={`rack-${category}`}
          onClick={(event) => {
            event.stopPropagation();

            if (!isDestroyerMode) return;

            // ① 棚を揺らす
            const direction = Math.random() < 0.5 ? -1 : 1;
            const strength = shakeStrengthRef.current;

            rackRef.current?.applyTorqueImpulse({ x: 0, y: 0, z: strength * direction }, true);

            shakeStrengthRef.current = Math.min(shakeStrengthRef.current + 2, 30);

            // ② 解放判定
            shakeCountRef.current += 1;

            if (shakeCountRef.current >= RELEASE_THRESHOLD) {
              onShakeThreshold?.();
              shakeCountRef.current = 0;
            }
          }}
        >
          <StandardDisplayRack />
          {children}
        </group>
      </RigidBody>

      <RackJoint anchorRef={anchorRef} rackRef={rackRef} />
    </>
  );
}

type RackJointProps = {
  anchorRef: React.RefObject<RapierRigidBody>;
  rackRef: React.RefObject<RapierRigidBody>;
};

function RackJoint({ anchorRef, rackRef }: RackJointProps): null {
  useRevoluteJoint(anchorRef, rackRef, [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 1],
  ]);

  return null;
}
