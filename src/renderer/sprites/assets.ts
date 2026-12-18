export const assets = [
  //players
  { id: "playerIdle", src: "/assets/player.png" },
  { id: "playerThrow", src: "" },
  { id: "playerCatch", src: "" },
  { id: "playerDrop", src: "" },
] as const;

export type AssetId = typeof assets[number]["id"];
