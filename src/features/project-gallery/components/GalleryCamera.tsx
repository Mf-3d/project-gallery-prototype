import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

type GalleryCameraProps = {
  progress: number;
};

export function GalleryCamera({ progress }: GalleryCameraProps): null {
  const { camera } = useThree();

  const targetPosition = useRef(new THREE.Vector3(2.5, 5.2, 7.5));
  const lookAtTarget = useRef(new THREE.Vector3(0, 3.2, 0));

  const startCameraPosition = new THREE.Vector3(2.5, 5.2, 7.5);
  const endCameraPosition = new THREE.Vector3(7.5, 5.2, -0.5);

  const startLookAt = new THREE.Vector3(0, 3.2, 0);
  const endLookAt = new THREE.Vector3(5.8, 3.2, -10.2);

  const targetLookAt = useRef(new THREE.Vector3(0, 3.2, 0));

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-4 * delta);

    targetPosition.current.lerpVectors(startCameraPosition, endCameraPosition, progress);

    targetLookAt.current.lerpVectors(startLookAt, endLookAt, progress);

    camera.position.lerp(targetPosition.current, alpha);
    lookAtTarget.current.lerp(targetLookAt.current, alpha);

    camera.lookAt(lookAtTarget.current);
  });

  return null;
}
