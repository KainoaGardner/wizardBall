import type { Container } from "pixi.js";
import type { SpriteManager } from "../sprites/spriteManager";
import type { GameSprite } from "../sprites/gameSprite";
import type { FilterManager } from "../filters/filterManager";

export abstract class BaseRenderer<T> {
  protected container: Container;
  protected spriteManager: SpriteManager;
  protected filterManager: FilterManager;

  protected gameSprites: Map<string, GameSprite> = new Map();

  protected views: Map<string, Container> = new Map();

  constructor(container: Container, spriteManager: SpriteManager, filterManager: FilterManager){
    this.container = container;
    this.spriteManager = spriteManager;
    this.filterManager = filterManager;
  }

  protected abstract create(objects: T): Container;
  protected abstract getId(object: T): string;
  protected abstract updateView(view: Container, object: T): void;

  protected getGameSprite(id: string): GameSprite | undefined {
    return this.gameSprites.get(id);
  }

  public update(objects: Iterable<T>): void{
    const aliveIds = new Set<string>();

    for (const object of objects){
      const id = this.getId(object);

      aliveIds.add(id);

      let view = this.views.get(id);
      if (!view){
        view = this.create(object);

        this.views.set(id, view);
        this.container.addChild(view);
      }

      this.updateView(view, object);
    }

    for (const [id, view] of this.views){
      if (!aliveIds.has(id)){
        view.destroy(({ children: true }))
        this.views.delete(id);
      }
    }
  }

  public destroy(): void {
    for (const view of this.views.values()){
      view.destroy(({children: true}));
    }

    this.views.clear();
    this.gameSprites.clear();
  }
}
