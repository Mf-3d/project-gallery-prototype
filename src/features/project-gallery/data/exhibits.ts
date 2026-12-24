export type ExhibitType = "application" | "mmd" | "game" | "library";

export type ShopExhibit = {
  id: string;
  title: string;
  description: string;
  type: ExhibitType;
  modelPath: string;
};

export const exhibits: ShopExhibit[] = [
  {
    id: "cliibot",
    title: "Cliibot",
    description: "小さなクリオネ型ロボット",
    type: "application",
    modelPath: "/assets/models/cliibot-trio.glb",
  },
  {
    id: "nyonk-engine",
    title: "Nyonk-engine",
    description: "小さなクリオネ型ロボット",
    type: "library",
    modelPath: "/assets/models/nyonk-engine-twin.glb",
  },
];
