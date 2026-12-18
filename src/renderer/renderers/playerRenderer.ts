import { Container, Sprite, Texture } from "pixi.js";
import type { Player } from "../../game/player/player";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";

export class PlayerRenderer extends BaseRenderer<Player> {

  protected getId(player: Player): string {
    return String(player.getId());
  }

  protected create(player: Player): Container {
    const view = new Container();
    const sprite = new Sprite(Texture.WHITE);

    sprite.anchor.set(0.5);
    sprite.width = player.getSize();
    sprite.height = player.getSize();

    view.addChild(sprite);
    return view;
  }

  protected updateView(view: Container, player: Player): void {
    const pos = player.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;
  }
}
