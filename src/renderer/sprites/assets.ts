export const assets = [
  //players
  { id: "playerIdle", src: "/assets/player.png" },
  { id: "playerThrow", src: "" },
  { id: "playerCatch", src: "" },
  { id: "playerDrop", src: "" },
  { id: "arenaTraining", src: "/assets/arenaTraining.png" },
  { id: "ball", src: "/assets/ball.png" },
  { id: "flameArea", src: "/assets/flameArea.png" },
] as const;

export type AssetId = typeof assets[number]["id"];
