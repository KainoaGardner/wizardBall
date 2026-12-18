import { Container, Sprite, Texture } from "pixi.js";
import type { Area } from "../../game/areas/area";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";
import { GameSprite } from "../sprites/gameSprite";

export class AreaRenderer extends BaseRenderer<Area> {

  protected getId(area: Area): string {
    return String(area.getId());
  }

  protected create(area: Area): Container {
    const size = area.getSize() * 2;
    const sprite = new GameSprite(this.spriteManager.get("flameArea"), size, size);

    this.gameSprites.set(String(area.getId()), sprite);

    const view = new Container();
    view.addChild(sprite.getSprite());
    return view;

  }

  protected updateView(view: Container, area: Area): void {
    const pos = area.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;

    const sprite = this.getGameSprite(String(area.getId()));
    if (!sprite) return;

    if (sprite.isPlaying()) return;
  }
}
