import { useEffect, useRef, type ReactNode } from "react";
import { FrameDisplay } from "./displays/FrameDisplay";
import { MonitorDisplay } from "./displays/MonitorDisplay";
import { PhysicsExhibit, type PhysicsExhibitHandle } from "./PsysicsExhibit";

type WallDisplayType = "frame" | "monitor";

type WallDisplayBaseProps = {
  type: WallDisplayType;
  position?: [number, number, number];
  rotation?: [number, number, number];
  isDestroyerMode?: boolean;
  onRegisterDestroy?: (destroy: () => void) => () => void;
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
  onRegisterDestroy,
}: WallDisplayProps): React.JSX.Element {
  const physicsExhibitRef = useRef<PhysicsExhibitHandle>(null);

  useEffect(() => {
    onRegisterDestroy?.(() => {
      physicsExhibitRef.current?.destroy();
    });
  }, [onRegisterDestroy]);

  return (
    <>
      {type === "frame" && (
        <FrameDisplay
          position={position}
          rotation={rotation}
          isDestroyerMode={isDestroyerMode}
          onRegisterDestroy={onRegisterDestroy}
        >
          {children as ReactNode}
        </FrameDisplay>
      )}

      {type === "monitor" && (
        <PhysicsExhibit
          ref={physicsExhibitRef}
          position={position}
          rotation={rotation}
          isDestroyerMode={isDestroyerMode ?? false}
          colliderSize={[0.6325, 0.4695, 0.1215]}
          colliderPosition={[0, -0.0512, 0.6434]}
        >
          <MonitorDisplay
            isDestroyerMode={isDestroyerMode}
            onDestroy={() => physicsExhibitRef.current?.destroy()}
          >
            {children as (isPoweredOn: boolean) => ReactNode}
          </MonitorDisplay>
        </PhysicsExhibit>
      )}
    </>
  );
}
