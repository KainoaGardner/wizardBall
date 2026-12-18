import { Container, Sprite, Texture } from "pixi.js";
import type { Ball } from "../../game/balls/ball";
import { BaseRenderer } from "./baseRenderer";
import { PIXELS_PER_UNIT } from "../../utils/global";

export class BallRenderer extends BaseRenderer<Ball> {

  protected getId(ball: Ball): string {
    return String(ball.getId());
  }

  protected create(ball: Ball): Container {
    const view = new Container();
    const sprite = new Sprite(Texture.WHITE);

    sprite.anchor.set(0.5);
    sprite.width = ball.getSize();
    sprite.height = ball.getSize();

    view.addChild(sprite);
    return view;
  }

  protected updateView(view: Container, ball: Ball): void {
    const pos = ball.getPosition();
    view.x = pos.x * PIXELS_PER_UNIT;
    view.y = pos.y * PIXELS_PER_UNIT;
  }
}
