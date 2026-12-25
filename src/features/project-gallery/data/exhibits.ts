import type { Exhibit } from "../../../shared/domain/exhibits/Exhibit";

export const exhibits: Exhibit[] = [
  {
    id: "cliibot",
    title: "Cliibot",
    description: "小さなクリオネ型ロボット",
    type: "application",
    iconPath: "assets/images/cliibot.png",
    models: {
      gallery: "assets/models/cliibot-trio.glb",
    },
  },
  {
    id: "nyonk-engine",
    title: "Nyonk-engine",
    description: "猫のマスコット",
    type: "library",
    iconPath: "assets/images/nyonk-engine.png",
    models: {
      gallery: "assets/models/nyonk-engine-twin.glb",
    },
  },
];