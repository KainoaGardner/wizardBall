import type { Container } from "pixi.js";

export abstract class BaseRenderer<T> {
  protected container: Container;

  protected views: Map<string, Container> = new Map();

  constructor(container: Container){
    this.container = container;
  }

  protected abstract create(objects: T): Container;
  protected abstract getId(object: T): string;
  protected abstract updateView(view: Container, object: T): void;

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
    this.container.destroy({children: true})
    this.views.clear();
  }
}
