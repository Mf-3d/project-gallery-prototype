import type { ReactNode } from "react";
import { useRef } from "react";
import { CuboidCollider, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { audioManager } from "../../../../shared/audio/audioInstance";
import { audioAssets } from "../../../../shared/audio/audioAssets";

type PhysicsExhibitProps = {
  children: ReactNode;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  isDestroyerMode: boolean;
  colliderSize: [number, number, number];
  colliderPosition?: [number, number, number];
  restitution?: number;
};

export function PhysicsExhibit({
  children,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  isDestroyerMode,
  colliderSize,
  colliderPosition = [0, 0, 0],
  restitution = 0.5,
}: PhysicsExhibitProps): React.JSX.Element {
  const rigidBodyRef = useRef<RapierRigidBody>(null);

  const handleClick = (): void => {
    if (!isDestroyerMode) return;

    const body = rigidBodyRef.current;
    if (!body) return;

    body.setBodyType(0, true);

    const angle = Math.random() * Math.PI * 2;
    const speed = 0.8 + Math.random() * 0.5;

    body.setLinvel(
      {
        x: Math.cos(angle) * speed,
        y: 1.2,
        z: Math.sin(angle) * speed,
      },
      true
    );

    const rotationDirection = Math.random() < 0.5 ? -1 : 1;

    body.setAngvel(
      {
        x: (Math.random() - 0.5) * 1.5,
        y: (Math.random() - 0.5) * 1.5,
        z: rotationDirection * (1.2 + Math.random() * 1.2),
      },
      true
    );
  };

  return (
    <RigidBody
      ref={rigidBodyRef}
      type="fixed"
      colliders={false}
      position={position}
      rotation={rotation}
      scale={scale}
      onCollisionEnter={() => {
        audioManager.playCollision(audioAssets.collision.id, 15);
      }}
    >
      {children}

      <mesh
        position={colliderPosition}
        onClick={(event) => {
          event.stopPropagation();
          handleClick();
        }}
      >
        <boxGeometry args={[colliderSize[0] * 2, colliderSize[1] * 2, colliderSize[2] * 2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <CuboidCollider args={colliderSize} position={colliderPosition} restitution={restitution} />
    </RigidBody>
  );
}
