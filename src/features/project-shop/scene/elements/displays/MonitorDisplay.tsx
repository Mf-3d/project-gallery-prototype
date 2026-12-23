import type { ReactNode } from "react";

type MonitorDisplayProps = {
  children?: ReactNode;
};

export function MonitorDisplay({ children }: MonitorDisplayProps) {
  return (
    <group position={[0, 0, 0.5]}>
      <MonitorFrame />
      {children}
    </group>
  );
}

function MonitorFrame() {
  return (
    <mesh>
      <boxGeometry args={[1.3, 0.85, 0.1]} />
      <meshStandardMaterial color="#252525" />
    </mesh>
  );
}
