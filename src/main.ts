import "./style.css";

import { Application } from 'pixi.js';
import { Game } from './game/game.ts';
import { Renderer } from "./renderer/renderer.ts";
import { STEP } from "./utils/global.ts";

function main(){
  const renderer = new Renderer();
  const game = new Game();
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
