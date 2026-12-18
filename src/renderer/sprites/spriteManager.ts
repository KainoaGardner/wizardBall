import type { AssetManager } from "./assetManager";
import type { AssetId } from "./assets";
import type { SpriteConfig } from "./spriteConfig";


const ANIMATION_SPEED = 0.15;

interface AnimationSource {
  textureId: AssetId;
  animated?: boolean;
  frameWidth?: number;
  frameHeight?: number;
  loop?: boolean;
}

export class SpriteManager {
  private sprites: Map<string, SpriteConfig> = new Map();
  private assets: AssetManager; 

  constructor(assets: AssetManager){
    this.assets = assets;
  }

  public create(
    id: string,
    animations: Record<string, AnimationSource>,
    initialAnimation: string,
    animationSpeed: number = ANIMATION_SPEED,
  ){
    const config: SpriteConfig = {
      animations: {},
      initialAnimation: initialAnimation,
      animationSpeed: animationSpeed,
    }

    for (const [name, animation] of Object.entries(animations)){
      config.animations[name] = {
        texture: this.assets.getTexture(animation.textureId),
        animated: animation.animated ?? false,
        frameWidth: animation.frameWidth,
        frameHeight: animation.frameHeight,
        loop: animation.loop ?? false,
      }
    }

    if (!config.animations[initialAnimation]){
      throw new Error(`No Initial animation ${initialAnimation}`);
    }

    this.sprites.set(id, config);
  }

  public delete(id: string): boolean {
    return this.sprites.delete(id);
  }

  public get(id: string): SpriteConfig {
    const config = this.sprites.get(id);
    if (!config) {
      throw new Error(`Sprite ${id} does not exist`);
    }

    return config;
  }

  public has(id: string): boolean {
    return this.sprites.has(id);
  }
}
