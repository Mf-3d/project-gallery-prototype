import type { ReactNode } from "react";

type FrameDisplayProps = {
  children?: ReactNode;
};

export function FrameDisplay({ children }: FrameDisplayProps): React.JSX.Element {
  return (
    <group position={[0, 0, 0.5]}>
      {/* 上 */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#8b603b" />
      </mesh>

      {/* 下 */}
      <mesh position={[0, -0.55, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#8b603b" />
      </mesh>

      {/* 左右 */}
      <mesh position={[-0.56, 0, 0]}>
        <boxGeometry args={[0.08, 1.1, 0.08]} />
        <meshStandardMaterial color="#8b603b" />
      </mesh>

      <mesh position={[0.56, 0, 0]}>
        <boxGeometry args={[0.08, 1.1, 0.08]} />
        <meshStandardMaterial color="#8b603b" />
      </mesh>

      <mesh position={[0, 0, -0.045]}>
        <planeGeometry args={[1.04, 0.94]} />
        <meshStandardMaterial color="#d8d0bd" />
      </mesh>
      {children}
    </group>
  );
}
