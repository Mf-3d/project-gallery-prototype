import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";
import { useGLTF } from "@react-three/drei";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { audioManager } from "../../../../shared/audio/audioInstance";
import { audioAssets } from "../../../../shared/audio/audioAssets";

const relativeModelPath = "assets/models/project-shop/control-box.glb";
const modelPath = resolveAssetPath(relativeModelPath);

type ControlBoxProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  isDestroyerMode: boolean;
  onToggleDestroyerMode: () => void;
};

export function ControlBox({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isDestroyerMode,
  onToggleDestroyerMode,
}: ControlBoxProps): React.JSX.Element {
  const buttonRef = useRef<THREE.Mesh>(null);
  const buttonMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const { scene } = useGLTF(modelPath);

  const { clonedScene, button, buttonMaterial } = useMemo(() => {
    const clonedScene = clone(scene);
    const button = clonedScene.getObjectByName("ControlBox_Button");

    if (!(button instanceof THREE.Mesh)) {
      throw new Error("ControlBox button mesh not found");
    }

    button.removeFromParent();

    const material = button.material;

    if (!(material instanceof THREE.MeshStandardMaterial)) {
      throw new Error("ControlBox button material is not MeshStandardMaterial");
    }

    const buttonMaterial = material.clone();
    button.material = buttonMaterial;

    return { clonedScene, button, buttonMaterial };
  }, [scene]);

  const initialButtonPosition = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    initialButtonPosition.current = button.position.clone();
  }, []);

  useFrame(() => {
    const button = buttonRef.current;
    const initialPosition = initialButtonPosition.current;

    if (!button || !initialPosition) return;

    const targetZ = initialPosition.z + (isDestroyerMode ? -0.025 : 0);

    button.position.z = THREE.MathUtils.lerp(button.position.z, targetZ, 0.8);
  });

  if (!(button instanceof THREE.Mesh)) {
    throw new Error("ControlBox button mesh not found");
  }

  useEffect(() => {
    buttonMaterialRef.current = buttonMaterial;

    return () => {
      buttonMaterial.dispose();
    };
  }, [buttonMaterial]);

  useEffect(() => {
    const material = buttonMaterialRef.current;

    if (!material) return;

    material.emissive.set(isDestroyerMode ? "#00ff00" : "#ff0000");
    material.emissiveIntensity = isDestroyerMode ? 2 : 1;
  }, [isDestroyerMode]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={clonedScene} />

      <primitive
        object={button}
        ref={buttonRef}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onToggleDestroyerMode();

          audioManager.playSound(audioAssets.monitorPowerOff.id, audioAssets.monitorPowerOff.channel);
        }}
      />
    </group>
  );
}
