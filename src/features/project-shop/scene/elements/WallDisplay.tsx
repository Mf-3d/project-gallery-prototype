import type { ReactNode } from "react";
import { FrameDisplay } from "./displays/FrameDisplay";
import { MonitorDisplay } from "./displays/MonitorDisplay";

type WallDisplayType = "frame" | "monitor";

type WallDisplayProps = {
  children?: ReactNode;
  type: WallDisplayType;
  position?: [number, number, number];
  rotation?: [number, number, number];
};

export function WallDisplay({
  children,
  type,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: WallDisplayProps) {
  return (
    <group position={position} rotation={rotation}>
      {type === "monitor" && <MonitorDisplay>{children}</MonitorDisplay>}
      {type === "frame" && <FrameDisplay>{children}</FrameDisplay>}
      {children}
    </group>
  );
}
