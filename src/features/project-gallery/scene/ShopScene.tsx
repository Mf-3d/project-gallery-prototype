import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ShopLayout } from "./ShopLayout";
import { CheckerboardGround } from "../../../shared/components/CheckerboardGround";
import { RetroRenderer } from "../../../shared/components/RetroRenderer";
import { GalleryCamera } from "../components/GalleryCamera";
import { useEffect, useRef, useState } from "react";
import { galleryZones, getGalleryZoneId, getGalleryZoneProgress } from "../data/galleryZones";
import { PhysicsGround } from "./elements/PhysicsGround";
import { Physics } from "@react-three/rapier";

export function ShopScene(): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);

  function getProgressFromHash(): number | null {
    const hash = window.location.hash.slice(1);

    if (!hash) return null;

    const category = galleryZones.find((zone) => zone.id === hash);

    if (!category) return null;

    return getGalleryZoneProgress(category.id);
  }

  const [progress, setProgress] = useState(() => getProgressFromHash() ?? 0);

  const isInitialRender = useRef(true);

  const dragStart = useRef<{
    x: number;
    progress: number;
    pointerId: number;
    isDragging: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  function clampProgress(value: number): number {
    return Math.max(0, Math.min(1, value));
  }

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    function handleWheel(event: WheelEvent): void {
      event.preventDefault();

      setProgress((current) => clampProgress(current + event.deltaY * 0.001));
    }

    element.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      element.removeEventListener("wheel", handleWheel);
    };
  }, []);

  const previousCategory = useRef(getGalleryZoneId(progress));

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    const category = getGalleryZoneId(progress);

    if (previousCategory.current === category) {
      return;
    }

    window.history.pushState({ category }, "", `#${category}`);

    previousCategory.current = category;
  }, [progress]);

  return (
    <div
      ref={containerRef}

      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        position: "relative",
      }}

      onPointerDown={(event) => {
        suppressClick.current = false;

        dragStart.current = {
          x: event.clientX,
          progress,
          pointerId: event.pointerId,
          isDragging: false,
        };
      }}

      onPointerUp={(event) => {
        const start = dragStart.current;

        if (!start || start.pointerId !== event.pointerId) {
          return;
        }

        suppressClick.current = start.isDragging;
        dragStart.current = null;
      }}

      onPointerCancel={() => {
        dragStart.current = null;
      }}

      onPointerMove={(event) => {
        const start = dragStart.current;

        if (!start || start.pointerId !== event.pointerId) {
          return;
        }

        const deltaX = event.clientX - start.x;

        if (!start.isDragging && Math.abs(deltaX) < 6) {
          return;
        }

        start.isDragging = true;

        setProgress(clampProgress(start.progress - deltaX * 0.001));
      }}
    >
      <Canvas
        shadows
        dpr={0.9}
        gl={{
          antialias: false,
          toneMapping: THREE.NoToneMapping,
        }}
        camera={{
          position: [0, 5.2, 7.5],
          fov: 45,
          near: 0.1,
          far: 1000,
        }}
        onCreated={({ gl, camera }) => {
          camera.lookAt(0, 3.2, 0);
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            console.error("WebGL context lost", event);
          });

          gl.domElement.addEventListener("webglcontextrestored", () => {
            console.info("WebGL context restored");
          });
        }}
        style={{
          width: "100%",
          height: "100%",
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
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          shadow-camera-near={0.1}
          shadow-camera-far={50}
        />

        <Physics gravity={[0, -9.81, 0]}>
          <CheckerboardGround />
          <PhysicsGround />

          <GalleryCamera progress={progress} />

          <ShopLayout suppressClick={suppressClick} />
        </Physics>

        <RetroRenderer />
      </Canvas>
    </div>
  );
}
