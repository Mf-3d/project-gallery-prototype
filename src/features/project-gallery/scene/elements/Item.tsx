import { useGLTF } from "@react-three/drei";
import { ProductTooltip } from "../../../../shared/components/ProductTooltip";
import { ProductOutline } from "../../../../shared/components/ProductOutline";
import { useEffect, useMemo, useRef } from "react";
import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";
import { exhibits } from "../../../../shared/data/loadExhibits";
import { PhysicsExhibit, type PhysicsExhibitHandle } from "./PsysicsExhibit";

type ItemProps = {
  id: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  onSelect?: (id: string) => void;
  onFocus?: (id: string) => void;
  onBlur?: (id: string) => void;
  onTap?: (id: string) => void;
  onRegisterDestroy?: (destroy: () => void) => () => void;
  isFocused?: boolean;
  suppressClick: React.RefObject<boolean>;
  isDestroyerMode?: boolean;
};

export function Item({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  onSelect,
  onFocus,
  onBlur,
  onRegisterDestroy,
  isFocused,
  suppressClick,
  isDestroyerMode,
}: ItemProps): React.JSX.Element {
  const exhibitRef = useRef<PhysicsExhibitHandle>(null);

  useEffect(() => {
    onRegisterDestroy?.(() => {
      exhibitRef.current?.destroy();
    });
  }, [onRegisterDestroy]);

  const exhibit = exhibits.find((exhibit) => exhibit.id === id);

  if (!exhibit) {
    throw new Error(`Exhibit not found: ${id}`);
  }

  const relativeModelPath = exhibit.models.gallery;

  if (!relativeModelPath) {
    throw new Error(`Gallery model not found for exhibit: ${exhibit.id}`);
  }

  const modelPath = resolveAssetPath(relativeModelPath);

  const { scene } = useGLTF(modelPath);

  const clonedScene = useMemo(() => scene.clone(), [scene]);

  return (
    <PhysicsExhibit
      ref={exhibitRef}
      position={position}
      rotation={rotation}
      scale={scale}
      isDestroyerMode={isDestroyerMode ?? false}
      colliderSize={[0.5, 0.5, 0.5]}
      restitution={0.5}
    >
      <group
        onPointerUp={(event) => {
          event.stopPropagation();

          if (suppressClick.current) return;

          if (event.nativeEvent.pointerType === "mouse") {
            onSelect?.(id);
            return;
          }

          if (isFocused) {
            onSelect?.(id);
            return;
          }

          onFocus?.(id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          onFocus?.(id);
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          onBlur?.(id);
        }}
      >
        {isFocused && (
          <>
            <ProductTooltip name={exhibit.title} />
            <ProductOutline scene={clonedScene} />
          </>
        )}

        <primitive object={clonedScene} />
      </group>
    </PhysicsExhibit>
  );
}
