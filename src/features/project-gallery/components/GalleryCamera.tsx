import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

type GalleryCameraProps = {
  progress: number;
};

const START_CAMERA_POSITION = new THREE.Vector3(0, 5.2, 7.5);
const END_CAMERA_POSITION = new THREE.Vector3(7.5, 5.2, -0.5);

const START_LOOK_AT = new THREE.Vector3(0, 3.2, 0);
const END_LOOK_AT = new THREE.Vector3(5.8, 3.2, -10.2);

export function GalleryCamera({ progress }: GalleryCameraProps): null {
  const { camera } = useThree();

  const targetPosition = useRef(new THREE.Vector3(2.5, 5.2, 7.5));
  const lookAtTarget = useRef(new THREE.Vector3(0, 3.2, 0));

  const targetLookAt = useRef(new THREE.Vector3(0, 3.2, 0));

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-4 * delta);

    targetPosition.current.lerpVectors(START_CAMERA_POSITION, END_CAMERA_POSITION, progress);

    targetLookAt.current.lerpVectors(START_LOOK_AT, END_LOOK_AT, progress);

    camera.position.lerp(targetPosition.current, alpha);
    lookAtTarget.current.lerp(targetLookAt.current, alpha);

    camera.lookAt(lookAtTarget.current);
  });

  return null;
}
