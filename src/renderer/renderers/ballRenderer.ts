import { Container, Sprite, Texture } from "pixi.js";
import type { Ball } from "../../game/balls/ball";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";
import { GameSprite } from "../sprites/gameSprite";

export class BallRenderer extends BaseRenderer<Ball> {

  protected getId(ball: Ball): string {
    return String(ball.getId());
  }

  protected create(ball: Ball): Container {
    const size = ball.getSize() * 2;
    const sprite = new GameSprite(this.spriteManager.get("ball"), size, size);

    this.gameSprites.set(String(ball.getId()), sprite);

    const view = new Container();
    view.addChild(sprite.getSprite());
    return view;
  }

  protected updateView(view: Container, ball: Ball): void {
    const pos = ball.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;

    const sprite = this.getGameSprite(String(ball.getId()));
    if (!sprite) return;


    const color = ball.getColor();
    if (color){
      const colorFilter = this.filterManager.createTint("color", color);
      sprite.addFilter("color", colorFilter); 
    } else {
      sprite.removeFilter("color"); 
    }

    if (sprite.isPlaying()) return;

    // if (player.throwing){
    //   sprite.playAnimation("throw");
    // } else if (player.arstt){
    //
    // }
  }
}
