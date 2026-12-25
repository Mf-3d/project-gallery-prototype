import { Item } from "./elements/Item";
import { Rack } from "./elements/Rack";
import { Shelf } from "./elements/Shelf";
import { Hook } from "./elements/Hook";
import { WallDisplay } from "./elements/WallDisplay";
import { Screen } from "./elements/screens/Screen";
import { useState } from "react";
import { audioManager } from "../../../shared/audio/audioInstance";

export function ShopLayout(): React.JSX.Element {
  const [focusedExhibitId, setFocusedExhibitId] = useState<string | null>(null);
  const [selectedExhibitId, setSelectedExhibitId] = useState<string | null>(null);

  return (
    <>
      <Rack category="applications" position={[0, 0, 0]}>
        <Shelf position={[0, 1, 0]}>
          <Item
            id="cliibot"
            position={[0, 0, 0.3]}
            scale={1.2}
            onSelect={(id) => {
              audioManager.playSelect();
              setSelectedExhibitId(id);
              // setFocusedExhibitId(null);
            }}
            onFocus={setFocusedExhibitId}
            onBlur={(id) => {
              setFocusedExhibitId((currentId) => (currentId === id ? null : currentId));
            }}
            isFocused={focusedExhibitId === "cliibot"}
          />
        </Shelf>
        <Hook position={[0.8, 3, 0]}>
          <Item
            id="nyonk-engine"
            position={[0, 0, 0.3]}
            onSelect={(id) => {
              audioManager.playSelect();
              setSelectedExhibitId(id);
              // setFocusedExhibitId(null);
            }}
            onFocus={setFocusedExhibitId}
            onBlur={(id) => {
              setFocusedExhibitId((currentId) => (currentId === id ? null : currentId));
            }}
            isFocused={focusedExhibitId === "nyonk-engine"}
          />
        </Hook>
        <WallDisplay type="monitor" position={[0, 5, -0.4]}>
          {(isPoweredOn) => (
            <Screen
              type="video"
              src={`${import.meta.env.BASE_URL}/assets/videos/monitor-test.mp4`}
              isPoweredOn={isPoweredOn}
            />
          )}
        </WallDisplay>
        <WallDisplay type="frame" position={[0, 3.5, -0.4]}>
          <Screen
            type="image"
            src={`${import.meta.env.BASE_URL}/assets/images/monitor-test.png`}
            fit="cover"
            size={[1.04, 0.94]}
          />
        </WallDisplay>
      </Rack>
      <Rack category="mmd" position={[2, 0, -3]} />
      <Rack category="games" position={[4, 0, -6]} />
      <Rack category="libraries" position={[6, 0, -9]}></Rack>
    </>
  );
}
