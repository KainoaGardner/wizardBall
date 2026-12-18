import { Application, Container } from "pixi.js";
import type { Game } from "../game/game";
import { resizeWorld, GAME_WIDTH, GAME_HEIGHT } from "./world";
import { PlayerRenderer } from "./renderers/playerRenderer";
import { BallRenderer } from "./renderers/ballRenderer";
import { AreaRenderer } from "./renderers/areaRenderer";
import { AssetManager } from "./sprites/assetManager";
import { SpriteManager } from "./sprites/spriteManager";
import { FilterManager } from "./filters/filterManager";
import { ArenaRenderer } from "./renderers/arenaRenderer";

export class Renderer {
  private app!: Application;

  private assets!: AssetManager;
  private spriteManager!: SpriteManager;
  private filterManager!: FilterManager;

  private world!: Container;
  private arena!: Container;
  private areas!: Container;
  private balls!: Container;
  private players!: Container;
  private effects!: Container;
  private ui!: Container;

  private playerRenderer!: PlayerRenderer;
  private ballRenderer!: BallRenderer;
  private areaRenderer!: AreaRenderer;
  private arenaRenderer!: ArenaRenderer;

  public async init(){
    this.app = new Application();

    this.assets = new AssetManager();
    await this.assets.load();
    this.initSpriteManage(); 
    this.filterManager = new FilterManager();

    await this.app.init({
      resizeTo: window,
      background: 0x222222,
      // antialias: true,
    })

    document.getElementById('app')!.appendChild(this.app.canvas);

    this.app.canvas.addEventListener("dragstart", (event) => {
        event.preventDefault();
    });

    this.world = new Container();

    this.arena = new Container();
    this.areas = new Container();
    this.balls = new Container();
    this.players = new Container();
    this.effects = new Container();
    this.ui = new Container();

    this.world.addChild(
      this.arena,
      this.areas,
      this.balls,
      this.players,
      this.effects,
    );

    this.arenaRenderer = new ArenaRenderer(this.arena, this.spriteManager, this.filterManager);
    this.arenaRenderer.create(GAME_WIDTH, GAME_HEIGHT);
    this.playerRenderer = new PlayerRenderer(this.players, this.spriteManager, this.filterManager);
    this.ballRenderer = new BallRenderer(this.balls, this.spriteManager, this.filterManager);
    this.areaRenderer = new AreaRenderer(this.areas, this.spriteManager, this.filterManager);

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
    this.playerRenderer.update(game.getPlayers());
    this.ballRenderer.update(game.getBalls());
    this.areaRenderer.update(game.getAreas());
  }

  public destroy(){
    this.arenaRenderer.destroy();
    this.playerRenderer.destroy();
    this.ballRenderer.destroy();
    this.areaRenderer.destroy();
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

    this.spriteManager.create(
      "arena", 
      { training: {
        textureId: "arenaTraining",
        animated: false,
        loop: false },
      },
      "training");

    this.spriteManager.create(
      "ball", 
      { ball: {
        textureId: "ball",
        animated: false,
        loop: false },
      },
      "ball");

    this.spriteManager.create(
      "flameArea", 
      { flameArea: {
        textureId: "flameArea",
        frameWidth: 32,
        frameHeight: 32,
        animated: true,
        loop: true },
      },
      "flameArea");
  }
}
