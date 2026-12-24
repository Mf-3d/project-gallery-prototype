import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";

type ImageScreenProps = {
  src: string;
  fit?: "cover" | "contain";
  size: [number, number];
};

export function ImageScreen({ src, fit = "contain", size }: ImageScreenProps): React.JSX.Element {
  const texture = useTexture(src) as THREE.Texture;
  const image = texture.image as HTMLImageElement;

  const [screenWidth, screenHeight] = size;

  const displayTexture = useMemo(() => {
    const clonedTexture = texture.clone();

    if (fit === "cover") {
      const image = texture.image as HTMLImageElement;
      const imageAspect = image.width / image.height;
      const screenAspect = screenWidth / screenHeight;

      let repeatX = 1;
      let repeatY = 1;

      if (imageAspect > screenAspect) {
        repeatX = screenAspect / imageAspect;
      } else {
        repeatY = imageAspect / screenAspect;
      }

      clonedTexture.repeat.set(repeatX, repeatY);
      clonedTexture.offset.set((1 - repeatX) / 2, (1 - repeatY) / 2);
    }

    clonedTexture.needsUpdate = true;

    return clonedTexture;
  }, [texture, fit, screenWidth, screenHeight]);

  const imageAspect = image.width / image.height;
  const screenAspect = screenWidth / screenHeight;

  let width = screenWidth;
  let height = screenHeight;

  if (fit === "contain") {
    if (imageAspect > screenAspect) {
      height = screenWidth / imageAspect;
    } else {
      width = screenHeight * imageAspect;
    }
  }

  return (
    <mesh position={[0, 0, 0.051]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={displayTexture} toneMapped={false} />
    </mesh>
  );
}
