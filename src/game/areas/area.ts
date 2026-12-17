import { Application, Container, Sprite } from 'pixi.js';
import { createCircleTexture } from '../../renderer/texture.ts';
import { PIXELS_PER_UNIT } from '../../utils/global.ts';
import type { PassiveState } from '../passives/passive.ts';
import type { Player } from '../player/player.ts';

export enum AREA_TYPE {
  Unset,
  Fire,
  Ice,
}

export interface AreaState {
  id: number;
  x: number;
  y: number;
  type: AREA_TYPE;
  alive: boolean;
}

export abstract class Area {
  private id: number;
  private size: number;
  private color: number;
  private type: AREA_TYPE = AREA_TYPE.Unset;
  private lifetime: number = 0;

  private x: number;
  private y: number;

  private alive: boolean = true;

  private container: Container;
  private sprite: Sprite;

  constructor(
    id: number,
    type: AREA_TYPE,
    x: number,
    y: number,
    size: number,
    color: number,
    lifetime: number,
    worldContainer: Container,
    app: Application,
  ) {

    this.id = id;
    this.type = type;
    this.size = size;
    this.color = color;
    this.lifetime = lifetime;

    this.x = x;
    this.y = y;

    this.container = new Container();
    this.container.x = x;
    this.container.y = y;
    this.container.zIndex = 0;

    const circleTex = createCircleTexture(app, size, color);
    this.sprite = new Sprite(circleTex);
    this.sprite.anchor.set(0.5);
    this.container.addChild(this.sprite);

    worldContainer.addChild(this.container);

    this.container.x = x * PIXELS_PER_UNIT;
    this.container.y = y * PIXELS_PER_UNIT;
  }

  public isAlive(){
    return this.alive;
  }

  public kill(){
    this.alive = false;
  }

  public getId(){
    return this.id;
  }

  public getAreaState(): AreaState {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      type: this.type,
      alive: this.alive,
    };
  }

  public setAreaState(state: AreaState){
    this.x = state.x;
    this.y = state.y;

    this.alive = state.alive;
  }

  public checkCollision(state: PassiveState, players: Player[]): void {
    for (const player of players){
      let sqDist = this.getPlayerDistance(player);             

      const scaledSize = this.size / PIXELS_PER_UNIT;
      const scaledPlayerSize = player.getSize() / PIXELS_PER_UNIT;
      sqDist -= scaledSize * scaledSize;
      sqDist -= scaledPlayerSize * scaledPlayerSize;
    
      if (sqDist <= 0){
        this.handleCollision(state, player);
      }
    }    
  }

  public abstract handleCollision(state: PassiveState, player: Player): void

  protected getPlayerDistance(player: Player): number{
    const playerPos = player.getPosition();  
    const dx = playerPos.x - this.x;
    const dy = playerPos.y - this.y;

    const sqDist = dx * dx + dy * dy;
    return sqDist;
  }

  public destroy(state: PassiveState): void {
    this.container.destroy();
  }

  public update(state: PassiveState, players: Player[]){
    this.lifetime--;

    if (this.lifetime <= 0)
      this.kill();

    this.checkCollision(state, players);
  }
}
