import { Application, Container } from "pixi.js";
import type { Game } from "../game/game";
import { resizeWorld } from "./world";

export class Renderer {
  private app!: Application;

  private world!: Container;
  private areas!: Container;
  private balls!: Container;
  private players!: Container;
  private effects!: Container;
  private ui!: Container;

  // private playerRenders = new Map<string, PlayerRender>();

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

    this.world.addChild(this.areas);
    this.world.addChild(this.balls);
    this.world.addChild(this.players);
    this.world.addChild(this.effects);

    resizeWorld(this.world);

    window.addEventListener('resize', () => {
      resizeWorld(this.world);
    })


    this.app.stage.addChild(this.world);
    this.app.stage.addChild(this.ui);
  }

  update(){
    // for (const player of game.getPlayers().values()){
    //   this.playerRenders.get(player.getId())?.update(player);
    // }

  }
}
