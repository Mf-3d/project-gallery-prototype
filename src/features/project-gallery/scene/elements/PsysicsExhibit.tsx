import * as THREE from "three";
import type { ReactNode } from "react";
import { useEffect, useImperativeHandle, useRef } from "react";
import {
  CuboidCollider,
  RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
} from "@react-three/rapier";
import { audioManager } from "../../../../shared/audio/audioInstance";
import { audioAssets } from "../../../../shared/audio/audioAssets";

export type PhysicsExhibitHandle = {
  destroy: () => void;
};

type PhysicsExhibitProps = {
  ref?: React.Ref<PhysicsExhibitHandle>;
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
  ref,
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
  const initialPoseRef = useRef<{
    translation: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number; w: number };
  } | null>(null);
  const visualRef = useRef<THREE.Group>(null);
  const shouldRestoreRef = useRef(false);

  const handleDestroy = (): void => {
    const body = rigidBodyRef.current;

    if (!isDestroyerMode || !body) return;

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

  useEffect(() => {
    const body = rigidBodyRef.current;
    if (!body) return;

    initialPoseRef.current = {
      translation: { ...body.translation() },
      rotation: { ...body.rotation() },
    };
  }, []);

  useEffect(() => {
    if (isDestroyerMode) return;

    shouldRestoreRef.current = true;
  }, [isDestroyerMode]);

  useBeforePhysicsStep(() => {
    if (!shouldRestoreRef.current) return;

    const body = rigidBodyRef.current;
    const initialPose = initialPoseRef.current;

    if (!body || !initialPose) return;

    body.setTranslation(initialPose.translation, true);
    body.setRotation(initialPose.rotation, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    body.setBodyType(1, true);

    shouldRestoreRef.current = false;
  });

  useImperativeHandle(ref, () => ({
    destroy: handleDestroy,
  }));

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
      {/* クリック判定 */}
      <mesh
        position={colliderPosition}
        raycast={isDestroyerMode ? undefined : () => null}
        onClick={(event) => {
          if (!isDestroyerMode) return;

          event.stopPropagation();
          handleDestroy();
        }}
      >
        <boxGeometry args={[colliderSize[0] * 2, colliderSize[1] * 2, colliderSize[2] * 2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* 展示物 */}
      <group ref={visualRef}>{children}</group>

      <CuboidCollider args={colliderSize} position={colliderPosition} restitution={restitution} />
    </RigidBody>
  );
}
