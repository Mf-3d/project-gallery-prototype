import { ExhibitIndex } from "../features/exhibit-index/components/ExhibitIndex";
import { ShopScene } from "../features/project-gallery/scene/ShopScene";
import { AudioProvider } from "../shared/audio/AudioProvider";
import "./App.css";

function App(): React.JSX.Element {
  return (
    <AudioProvider>
      <main className="app">
        <section className="app-gallery">
          <ShopScene />
        </section>

        <ExhibitIndex />
      </main>
    </AudioProvider>
  );
}

export default App;
