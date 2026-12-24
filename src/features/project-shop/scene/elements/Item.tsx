import { useGLTF } from "@react-three/drei";
import { exhibits } from "../../data/exhibits";

type ItemProps = {
  id: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

export function Item({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: ItemProps): React.JSX.Element {
  const exhibit = exhibits.find((exhibit) => exhibit.id === id);

  if (!exhibit) {
    throw new Error(`Exhibit not found: ${id}`);
  }

  const { scene } = useGLTF(exhibit.modelPath);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={scene.clone()} />
    </group>
  );
}
