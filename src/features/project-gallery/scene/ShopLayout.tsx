import { Item } from "./elements/Item";
import { Rack } from "./elements/Rack";
import { Shelf } from "./elements/Shelf";
import { Hook } from "./elements/Hook";
import { WallDisplay } from "./elements/WallDisplay";
import { Screen } from "./elements/screens/Screen";
import { useState } from "react";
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

  return (
    <>
      <Rack category="applications" position={getGalleryZonePosition("applications")}>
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
          />
        </Hook>
        <WallDisplay type="monitor" position={[-0.3, 5.5, -0.4]} isDestroyerMode={isDestroyerMode}>
          {(isPoweredOn) => (
            <Screen
              type="video"
              src={resolveAssetPath("assets/videos/monitor-test.mp4")}
              isPoweredOn={isPoweredOn}
            />
          )}
        </WallDisplay>
        <WallDisplay type="frame" position={[0, 3.5, -0.4]} isDestroyerMode={isDestroyerMode}>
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
