import type { Texture } from "pixi.js";

export interface AnimationConfig {
  texture: Texture;
  frameWidth?: number;
  frameHeight?: number;
  animated: boolean;
  loop: boolean;
}

export interface SpriteConfig {
  animations: Record<string, AnimationConfig>;
  initialAnimation: string;
  animationSpeed: number;
}
