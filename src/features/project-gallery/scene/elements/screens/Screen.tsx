import { ImageScreen } from "./ImageScreen";
import { VideoScreen } from "./VideoScreen";

type ScreenProps = {
  type: "image" | "video";
  src: string;
  fit?: "cover" | "contain";
  size?: [number, number];
  isPoweredOn?: boolean;
};

export function Screen({
  type,
  src,
  fit = "contain",
  size = [1.15, 0.7],
  isPoweredOn,
}: ScreenProps): React.JSX.Element {
  if (isPoweredOn === false) {
    return (
      <mesh>
        <planeGeometry args={size} />
        <meshBasicMaterial color="#000000" />
      </mesh>
    );
  }

  switch (type) {
    case "image": {
      return <ImageScreen src={src} fit={fit} size={size} />;
    }
    case "video": {
      return <VideoScreen src={src} fit={fit} size={size} />;
    }
  }
}
