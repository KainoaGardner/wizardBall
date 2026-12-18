import { Application, Container } from "pixi.js";
import type { Game } from "../game/game";
import { resizeWorld } from "./world";
import { PlayerRenderer } from "./renderers/playerRenderer";
import { BallRenderer } from "./renderers/ballRenderer";
import { AreaRenderer } from "./renderers/areaRenderer";
import { AssetManager } from "./sprites/assetManager";
import { SpriteManager } from "./sprites/spriteManager";

export class Renderer {
  private app!: Application;

  private assets!: AssetManager;
  private spriteManager!: SpriteManager;

  private world!: Container;
  private areas!: Container;
  private balls!: Container;
  private players!: Container;
  private effects!: Container;
  private ui!: Container;

  private playerRender!: PlayerRenderer;
  private ballRender!: BallRenderer;
  private areaRender!: AreaRenderer;

  public async init(){
    this.app = new Application();

    this.assets = new AssetManager();
    await this.assets.load();
    this.initSpriteManage(); 

    await this.app.init({
      resizeTo: window,
      background: 0x222222,
      antialias: true,
    })

    document.getElementById('app')!.appendChild(this.app.canvas);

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

    this.playerRender = new PlayerRenderer(this.players, this.spriteManager);
    this.ballRender = new BallRenderer(this.balls, this.spriteManager);
    this.areaRender = new AreaRenderer(this.areas, this.spriteManager);

    resizeWorld(this.world);

    window.addEventListener('resize', () => {
      resizeWorld(this.world);
    })


    this.app.stage.addChild(this.world);
    this.app.stage.addChild(this.ui);
  }

  public getApp(): Application {
    return this.app;
  }

  public getWorld(): Container {
    return this.world;
  }

  public update(game: Game){
    this.playerRender.update(game.getPlayers());
    this.ballRender.update(game.getBalls());
    this.areaRender.update(game.getAreas());
  }

  public destroy(){
    this.playerRender.destroy();
    this.ballRender.destroy();
    this.areaRender.destroy();
  }

  private initSpriteManage(){
    this.spriteManager = new SpriteManager(this.assets);
    this.spriteManager.create(
      "player", 
      { idle: {
        textureId: "playerIdle",
        animated: false,
        loop: false },
      },
      "idle");
  }
}
