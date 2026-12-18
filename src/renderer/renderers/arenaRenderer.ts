import { Container, Sprite, Texture } from "pixi.js";
import type { Player } from "../../game/player/player";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";
import { GameSprite } from "../sprites/gameSprite";
import type { SpriteManager } from "../sprites/spriteManager";
import type { FilterManager } from "../filters/filterManager";

export class ArenaRenderer {
  private container: Container;
  private spriteManager: SpriteManager;
  private filterManager: FilterManager;

  private background!: GameSprite;

  constructor(container: Container, spriteManager: SpriteManager, filterManager: FilterManager){
    this.container = container;
    this.spriteManager = spriteManager;
    this.filterManager = filterManager;
  }

  public create(width: number, height: number): void {
    this.background = new GameSprite(this.spriteManager.get("arena"), width, height);
    this.container.addChild(this.background.getSprite());
  }

  public destroy(): void {
    this.background?.getSprite().destroy({
      texture: false,
      textureSource: false,
    });
  }
}
