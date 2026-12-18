import "./style.css";

import { Game } from './game/game.ts';
import { Renderer } from "./renderer/renderer.ts";
import { Input } from "./input/input.ts";
import { Network } from "./server/network.ts";
import { STEP } from "./utils/global.ts";

async function main(){
  const renderer = new Renderer();
  await renderer.init();

  const input = new Input(renderer.getApp(), renderer.getWorld());
  const network = new Network("ws://localhost:3000", "room1");
  const game = new Game(input, network);

  const gameLoop = new GameLoop(game, renderer);
  gameLoop.init();
}

export class GameLoop {
  private game: Game;
  private renderer: Renderer;

  private acc = 0;
  private lastTime = 0;

  constructor(game: Game, renderer: Renderer){
    this.game = game;
    this.renderer = renderer;
  }

  public init(){
    this.lastTime = performance.now();
    requestAnimationFrame(this.gameLoop);
  }

  private gameLoop = () => {
    const now = performance.now();
    const delta = (now - this.lastTime) / 1000;

    this.lastTime = now;
    this.acc += delta;

    while (this.acc >= STEP){
      this.game.update();
      this.acc -= STEP;
    }

    this.renderer.update(this.game);
    requestAnimationFrame(this.gameLoop);
  }
}

main();
