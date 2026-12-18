import { Assets, Texture } from "pixi.js";
import { assets, type AssetId } from "./assets";

export class AssetManager {
  async load(): Promise<void> {
    await Assets.load(assets.map(asset => (
      {alias: asset.id, src: asset.src}
    )));

    for (const asset of assets){
      const texture = Assets.get<Texture>(asset.id);
      if (!texture) continue;
      texture.source.scaleMode = "nearest";
    }
  }

  getTexture(id: AssetId): Texture {
    const texture = Assets.get<Texture>(id);

    if (!texture){
      throw new Error(`Texture ${id} not found`);
    }

    return texture;
  }  
}
