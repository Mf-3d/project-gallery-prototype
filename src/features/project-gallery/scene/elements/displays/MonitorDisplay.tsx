import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { audioManager } from "../../../../../shared/audio/audioInstance";
import { useAudio } from "../../../../../shared/audio/useAudio";
import { audioAssets } from "../../../../../shared/audio/audioAssets";
import { resolveAssetPath } from "../../../../../shared/assets/resolveAssetPath";
import { PhysicsExhibit } from "../PsysicsExhibit";

type MonitorDisplayProps = {
  children?: (isPoweredOn: boolean) => ReactNode;
  isDestroyerMode?: boolean;
  onDestroy?: () => void;
};

const relativeModelPath = "assets/models/project-shop/monitor.glb";

if (!relativeModelPath) {
  throw new Error(`Monitor model not found`);
}

const modelPath = resolveAssetPath(relativeModelPath);

export function MonitorDisplay({
  children,
  isDestroyerMode = false,
  onDestroy,
}: MonitorDisplayProps): React.JSX.Element {
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const { isAudioReady } = useAudio();

  const { scene } = useGLTF(modelPath);

  const monitor = useMemo(() => {
    const clonedScene = scene.clone();

    clonedScene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      object.material = Array.isArray(object.material)
        ? object.material.map((material) => material.clone())
        : object.material.clone();
    });

    return clonedScene;
  }, [scene]);

  useEffect(() => {
    monitor.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      const materials = Array.isArray(object.material) ? object.material : [object.material];

      for (const material of materials) {
        if (material.name !== "M_Power_Indicator") continue;
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;

        material.emissive.set(isPoweredOn ? "#ff3030" : "#000000");
        material.emissiveIntensity = isPoweredOn ? 1 : 0;
      }
    });
  }, [monitor, isPoweredOn]);

  return (
    <PhysicsExhibit
      position={[0, 0, 0]}
      isDestroyerMode={isDestroyerMode}
      colliderSize={[0.6325, 0.4695, 0.1215]}
      colliderPosition={[0, -0.0512, -0.0566]}
      restitution={0.5}
    >
      <group
        position={[0, 0, 0.7]}
        onClick={(event) => {
          event.stopPropagation();

          if (isDestroyerMode) {
            onDestroy?.();
            return;
          }

          const nextPowerState = !isPoweredOn;

          // 電源状態は音声処理を待たずに更新
          setIsPoweredOn(nextPowerState);

          if (!isAudioReady) return;

          const sound = nextPowerState ? audioAssets.monitorPowerOn : audioAssets.monitorPowerOff;

          void (async () => {
            try {
              await audioManager.resume();
              audioManager.playSound(sound.id, sound.channel);
            } catch (error) {
              console.error("Failed to play monitor power sound:", error);
            }
          })();
        }}
      >
        <primitive object={monitor} />
        {children?.(isPoweredOn)}
      </group>
    </PhysicsExhibit>
  );
}
