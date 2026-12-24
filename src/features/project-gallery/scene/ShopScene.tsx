import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ShopLayout } from "./ShopLayout";
import { CheckerboardGround } from "../../../shared/components/CheckerboardGround";
import { RetroRenderer } from "../../../shared/components/RetroRenderer";

export function ShopScene(): React.JSX.Element {
  return (
    <Canvas
      shadows
      dpr={0.9}
      gl={{
        antialias: false,
        toneMapping: THREE.NoToneMapping,
      }}
      camera={{
        position: [2.5, 5.2, 7.5],
        fov: 45,
        near: 0.1,
        far: 1000,
      }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 3.2, 0);
      }}
      style={{
        width: "100%",
        height: "95vh",
        touchAction: "none",
      }}
    >
      <color attach="background" args={["#f0f0f0"]} />
      <fog attach="fog" args={["#f0f0f0", 14, 24]} />

      <ambientLight intensity={1.2} />
      <directionalLight
        position={[5, 10, 7]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />

      <CheckerboardGround />

      <ShopLayout />

      <RetroRenderer />
    </Canvas>
  );
}
