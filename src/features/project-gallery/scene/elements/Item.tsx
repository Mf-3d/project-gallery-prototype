import { useGLTF } from "@react-three/drei";
import { ProductTooltip } from "../../../../shared/components/ProductTooltip";
import { ProductOutline } from "../../../../shared/components/ProductOutline";
import { useMemo } from "react";
import { resolveAssetPath } from "../../../../shared/assets/resolveAssetPath";
import exhibitsData from "../../../../shared/data/exhibits.json";
import { ExhibitsSchema } from "../../../../shared/domain/exhibits/ExhibitSchema";

type ItemProps = {
  id: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  onSelect?: (id: string) => void;
  onFocus?: (id: string) => void;
  onBlur?: (id: string) => void;
  onTap?: (id: string) => void;
  isFocused?: boolean;
  suppressClick: React.RefObject<boolean>;
};

export function Item({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  onSelect,
  onFocus,
  onBlur,
  isFocused,
  suppressClick,
}: ItemProps): React.JSX.Element {
  const exhibits = ExhibitsSchema.parse(exhibitsData);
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
    <group
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerUp={(event) => {
        event.stopPropagation();

        if (suppressClick.current) {
          return;
        }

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
  );
}
