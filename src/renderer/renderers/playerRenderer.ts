import { Container, Sprite, Texture } from "pixi.js";
import type { Player } from "../../game/player/player";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";
import { GameSprite } from "../sprites/gameSprite";

export class PlayerRenderer extends BaseRenderer<Player> {

  protected getId(player: Player): string {
    return String(player.getId());
  }

  protected create(player: Player): Container {
    const size = player.getSize() * 2;
    const sprite = new GameSprite(this.spriteManager.get("ball"), size, size);

    const colorFilter = this.filterManager.createTint("color", player.getColor());
    sprite.addFilter("color", colorFilter); 

    this.gameSprites.set(String(player.getId()), sprite);

    const view = new Container();
    view.addChild(sprite.getSprite());
    return view;
  }

  protected updateView(view: Container, player: Player): void {
    const pos = player.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;

    const sprite = this.getGameSprite(String(player.getId()));
    if (!sprite) return;

    if (sprite.isPlaying()) return;

    // if (player.throwing){
    //   sprite.playAnimation("throw");
    // } else if (player.arstt){
    //
    // }
  }
}
