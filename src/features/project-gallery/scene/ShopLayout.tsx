import { Item } from "./elements/Item";
import { Rack } from "./elements/Rack";
import { Shelf } from "./elements/Shelf";
import { Hook } from "./elements/Hook";
import { WallDisplay } from "./elements/WallDisplay";
import { Screen } from "./elements/screens/Screen";
import { useCallback, useEffect, useRef, useState } from "react";
import { audioManager } from "../../../shared/audio/audioInstance";
import { resolveAssetPath } from "../../../shared/assets/resolveAssetPath";
import { getGalleryZonePosition } from "../data/galleryZones";
import { ControlBox } from "./elements/ControlBox";

type ShopLayoutProps = {
  suppressClick: React.RefObject<boolean>;
};

export function ShopLayout({ suppressClick }: ShopLayoutProps): React.JSX.Element {
  const [focusedExhibitId, setFocusedExhibitId] = useState<string | null>(null);
  const [isDestroyerMode, setIsDestroyerMode] = useState(false);
  const destroyHandlersRef = useRef(new Set<() => void>());
  const destroyIndexRef = useRef(0);

  const releaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isReleasingRef = useRef(false);
  const isDestroyerModeRef = useRef(isDestroyerMode);

  const registerDestroy = useCallback((destroy: () => void) => {
    destroyHandlersRef.current.add(destroy);

    return () => {
      destroyHandlersRef.current.delete(destroy);
    };
  }, []);

  const destroyNextExhibit = useCallback(() => {
    const handlers = Array.from(destroyHandlersRef.current);
    const next = handlers[destroyIndexRef.current];

    if (!next) return false;

    destroyIndexRef.current += 1;
    next();

    return true;
  }, []);

  const destroyAllExhibits = useCallback(() => {
    if (!isDestroyerMode || isReleasingRef.current) return;

    isReleasingRef.current = true;

    const releaseNext = (): void => {
      if (!isDestroyerModeRef.current) {
        isReleasingRef.current = false;
        return;
      }

      const hasNext = destroyNextExhibit();

      if (hasNext) {
        releaseTimerRef.current = window.setTimeout(releaseNext, 300);
      } else {
        releaseTimerRef.current = null;
        isReleasingRef.current = false;
      }
    };

    releaseNext();
  }, [destroyNextExhibit, isDestroyerMode]);

  useEffect(() => {
    isDestroyerModeRef.current = isDestroyerMode;

    if (!isDestroyerMode) {
      destroyIndexRef.current = 0;

      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
        releaseTimerRef.current = null;
      }

      isReleasingRef.current = false;
    }
  }, [isDestroyerMode]);

  useEffect(() => {
    return () => {
      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      <Rack
        category="applications"
        position={getGalleryZonePosition("applications")}
        isShakeable
        onShakeThreshold={destroyAllExhibits}
        isDestroyerMode={isDestroyerMode}
      >
        <ControlBox
          position={[0.8, 5, 0]}
          isDestroyerMode={isDestroyerMode}
          onToggleDestroyerMode={() => {
            setIsDestroyerMode((current) => !current);
          }}
        />
        <Shelf position={[0, 1, 0]}>
          <Item
            id="cliibot"
            position={[0, 0, 0.3]}
            scale={1.2}
            onSelect={() => {
              audioManager.playSelect();
            }}
            onFocus={setFocusedExhibitId}
            onBlur={(id) => {
              setFocusedExhibitId((currentId) => (currentId === id ? null : currentId));
            }}
            isFocused={focusedExhibitId === "cliibot"}
            suppressClick={suppressClick}
            isDestroyerMode={isDestroyerMode}
            onRegisterDestroy={registerDestroy}
          />
        </Shelf>
        <Hook position={[0.8, 3, 0]}>
          <Item
            id="nyonk-engine"
            position={[0, 0, 0.3]}
            onSelect={() => {
              audioManager.playSelect();
            }}
            onFocus={setFocusedExhibitId}
            onBlur={(id) => {
              setFocusedExhibitId((currentId) => (currentId === id ? null : currentId));
            }}
            isFocused={focusedExhibitId === "nyonk-engine"}
            suppressClick={suppressClick}
            isDestroyerMode={isDestroyerMode}
            onRegisterDestroy={registerDestroy}
          />
        </Hook>
        <WallDisplay
          type="monitor"
          position={[-0.3, 5.5, -0.4]}
          isDestroyerMode={isDestroyerMode}
          onRegisterDestroy={registerDestroy}
        >
          {(isPoweredOn) => (
            <Screen
              type="video"
              src={resolveAssetPath("assets/videos/monitor-test.mp4")}
              isPoweredOn={isPoweredOn}
            />
          )}
        </WallDisplay>
        <WallDisplay
          type="frame"
          position={[0, 3.5, -0.4]}
          isDestroyerMode={isDestroyerMode}
          onRegisterDestroy={registerDestroy}
        >
          <Screen
            type="image"
            src={resolveAssetPath("assets/images/monitor-test.png")}
            fit="cover"
            size={[1.04, 0.94]}
          />
        </WallDisplay>
      </Rack>
      <Rack category="mmd" position={getGalleryZonePosition("mmd")} />
      <Rack category="games" position={getGalleryZonePosition("games")} />
      <Rack category="libraries" position={getGalleryZonePosition("libraries")}></Rack>
    </>
  );
}
