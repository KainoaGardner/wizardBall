import { Application, Container } from "pixi.js";
import type { Game } from "../game/game";
import { resizeWorld } from "./world";
import { PlayerRenderer } from "./renderers/playerRenderer";
import { BallRenderer } from "./renderers/ballRenderer";
import { AreaRenderer } from "./renderers/areaRenderer";

export class Renderer {
  private app!: Application;

  private world!: Container;
  private areas!: Container;
  private balls!: Container;
  private players!: Container;
  private effects!: Container;
  private ui!: Container;

  private playerRender!: PlayerRenderer;
  private ballRender!: BallRenderer;
  private areaRender!: AreaRenderer;

  async init(canvas: HTMLCanvasElement){
    this.app = new Application();

    await this.app.init({
      canvas,
      resizeTo: window,
      background: 0x000000,
      antialias: true,
    })

    this.app.canvas.addEventListener("dragstart", (event) => {
        event.preventDefault();
    });

    this.world = new Container();

    this.areas = new Container();
    this.balls = new Container();
    this.players = new Container();
    this.effects = new Container();
    this.ui = new Container();

    this.world.addChild(
      this.areas,
      this.balls,
      this.players,
      this.effects,
    );

    this.playerRender = new PlayerRenderer(this.players);
    this.ballRender = new BallRenderer(this.balls);
    this.areaRender = new AreaRenderer(this.areas);

    resizeWorld(this.world);

    window.addEventListener('resize', () => {
      resizeWorld(this.world);
    })


    this.app.stage.addChild(this.world);
    this.app.stage.addChild(this.ui);
  }

  update(game: Game){
    this.playerRender.update(game.getPlayers());
    this.ballRender.update(game.getBalls());
    this.areaRender.update(game.getAreas());
  }

  destroy(){
    this.playerRender.destroy();
    this.ballRender.destroy();
    this.areaRender.destroy();
  }
}
