import * as THREE from "three";
import { useEffect, useMemo, useState } from "react";

type VideoScreenProps = {
  src: string;
  fit?: "cover" | "contain";
  size: [number, number];
};

export function VideoScreen({ src, fit = "contain", size }: VideoScreenProps): React.JSX.Element | null {
  const [videoSize, setVideoSize] = useState({
    width: 0,
    height: 0,
  });

  const [screenWidth, screenHeight] = size;

  const videoAspect = videoSize.width / videoSize.height;
  const screenAspect = screenWidth / screenHeight;

  let width = screenWidth;
  let height = screenHeight;

  if (fit === "contain" && videoSize.width > 0 && videoSize.height > 0) {
    if (videoAspect > screenAspect) {
      height = screenWidth / videoAspect;
    } else {
      width = screenHeight * videoAspect;
    }
  }

  const video = useMemo(() => {
    const element = document.createElement("video");

    element.crossOrigin = "anonymous";
    element.src = src;
    element.loop = true;
    element.muted = true;
    element.playsInline = true;
    element.autoplay = true;

    return element;
  }, [src]);

  const texture = useMemo(() => {
    const videoTexture = new THREE.VideoTexture(video);

    videoTexture.colorSpace = THREE.SRGBColorSpace;
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;

    return videoTexture;
  }, [video]);

  const displayTexture = useMemo(() => {
    const clonedTexture = texture.clone();

    if (fit === "cover" && videoSize.width > 0 && videoSize.height > 0) {
      const videoAspect = videoSize.width / videoSize.height;
      const screenAspect = screenWidth / screenHeight;

      let repeatX = 1;
      let repeatY = 1;

      if (videoAspect > screenAspect) {
        repeatX = screenAspect / videoAspect;
      } else {
        repeatY = videoAspect / screenAspect;
      }

      clonedTexture.repeat.set(repeatX, repeatY);
      clonedTexture.offset.set((1 - repeatX) / 2, (1 - repeatY) / 2);
    }

    clonedTexture.needsUpdate = true;
    return clonedTexture;
  }, [texture, fit, videoSize, screenWidth, screenHeight]);

  useEffect(() => {
    const handleLoadedMetadata = (): void => {
      setVideoSize({
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      handleLoadedMetadata();
    }

    void video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error("Failed to play video:", error);
    });

    return () => {
      video.pause();
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [video, texture]);

  if (videoSize.width === 0 || videoSize.height === 0) {
    return null;
  }

  return (
    <mesh position={[0, 0, 0.051]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={displayTexture} toneMapped={false} />
    </mesh>
  );
}
