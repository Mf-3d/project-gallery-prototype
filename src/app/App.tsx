import { ShopScene } from "../features/project-shop/scene/ShopScene";
import { AudioProvider} from "../features/audio/AudioProvider";

function App(): React.JSX.Element {
  return (
    <AudioProvider>
      <ShopScene />
    </AudioProvider>
  );
}

export default App;
