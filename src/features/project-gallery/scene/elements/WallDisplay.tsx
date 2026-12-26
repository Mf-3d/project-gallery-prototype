import type { ReactNode } from "react";
import { FrameDisplay } from "./displays/FrameDisplay";
import { MonitorDisplay } from "./displays/MonitorDisplay";

type WallDisplayType = "frame" | "monitor";

type WallDisplayBaseProps = {
  type: WallDisplayType;
  position?: [number, number, number];
  rotation?: [number, number, number];
  isDestroyerMode?: boolean;
};

type WallDisplayProps =
  | (WallDisplayBaseProps & {
      type: "frame";
      children?: ReactNode;
    })
  | (WallDisplayBaseProps & {
      type: "monitor";
      children?: (isPoweredOn: boolean) => ReactNode;
    });

export function WallDisplay({
  children,
  type,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isDestroyerMode,
}: WallDisplayProps): React.JSX.Element {
  return (
    <>
      {type === "frame" && (
        <FrameDisplay position={position} rotation={rotation} isDestroyerMode={isDestroyerMode}>
          {children as ReactNode}
        </FrameDisplay>
      )}

      {type === "monitor" && (
        <group position={position} rotation={rotation}>
          <MonitorDisplay>{children as (isPoweredOn: boolean) => ReactNode}</MonitorDisplay>
        </group>
      )}
    </>
  );
}
