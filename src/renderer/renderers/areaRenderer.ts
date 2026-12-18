import { Container, Sprite, Texture } from "pixi.js";
import type { Area } from "../../game/areas/area";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";

export class AreaRenderer extends BaseRenderer<Area> {

  protected getId(area: Area): string {
    return String(area.getId());
  }

  protected create(area: Area): Container {
    const view = new Container();
    const sprite = new Sprite(Texture.WHITE);

    sprite.anchor.set(0.5);
    sprite.width = area.getSize();
    sprite.height = area.getSize();

    view.addChild(sprite);
    return view;
  }

  protected updateView(view: Container, area: Area): void {
    const pos = area.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;
  }
}
