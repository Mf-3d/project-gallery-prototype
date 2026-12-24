import { ShopScene } from "../features/project-gallery/scene/ShopScene";
import { AudioProvider} from "../features/audio/AudioProvider";

function App(): React.JSX.Element {
  return (
    <AudioProvider>
      <ShopScene />
    </AudioProvider>
  );
}

export default App;
