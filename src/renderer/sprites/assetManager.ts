import { Assets, Texture } from "pixi.js";
import { assets, type AssetId } from "./assets";

export class AssetManager {
  async load(): Promise<void> {
    await Assets.load(assets.map(asset => (
      {alias: asset.id, src: asset.src}
    )));
  }

  getTexture(id: AssetId): Texture {
    const texture = Assets.get<Texture>(id);

    if (!texture){
      throw new Error(`Texture ${id} not found`);
    }

    return texture;
  }  
}
