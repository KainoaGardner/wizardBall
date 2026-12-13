import { Player } from '../../player/player.ts';
import { Ball } from '../../balls/ball.ts';
import { Passive, type PassiveState } from '../../passives/passive.ts';

import planck from 'planck';
import { Application, Container, Sprite, Texture } from 'pixi.js';

import { Physics } from '../../utils/physics.ts';

import { createCircleTexture } from '../../utils/texture.ts';
import { FREEZE_TYPE, PIXELS_PER_UNIT, SLEEP_TYPE, TEAM_SIDE } from '../../utils/global.ts';

export enum AREA_TYPE {
  Unset,
  Fire,
  Ice,
}

export interface AreaState {
  id: number;
  x: number;
  y: number;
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

  // public getAreaState(): AreaState {
  //   return {
  //     x: this.x,
  //     y: this.y,
  //     alive: this.alive,
  //   };
  // }
  //
  // public setAreaState(state: AreaState){
  //   this.x = state.x;
  //   this.y = state.y;
  //
  //   this.alive = state.alive;
  // }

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
      this.alive = false;

    this.checkCollision(state, players);
  }
}

export class FireArea extends Area{
  private damage: number;

  constructor(
    type: AREA_TYPE,
    x: number,
    y: number,
    size: number,
    color: number,
    lifetime: number,
    damage: number,
    worldContainer: Container,
    app: Application,
  ){
    super(type, x, y, size, color, lifetime, worldContainer, app);
    this.damage = damage;
  }

  public handleCollision(state: PassiveState, player: Player): void {
    player.takeDamage(state, this.damage);
  }
}

const MAX_ICE_SLOW = 2000;
const PER_TICK_UNSLOW = 25;

export class IceArea extends Area{
  private damage: number;
  private playerSlow: Map<number, number> = new Map<number, number>();
  private slowPerTick = 0;

  constructor(
    type: AREA_TYPE,
    x: number,
    y: number,
    size: number,
    color: number,
    lifetime: number,
    damage: number,
    worldContainer: Container,
    app: Application,
  ){
    super(type, x, y, size, color, lifetime, worldContainer, app);
    this.damage = damage;
    this.slowPerTick = MAX_ICE_SLOW / lifetime;
  }

  public handleCollision(state: PassiveState, player: Player): void {
    if (!this.playerSlow.has(player.getId())){
      this.playerSlow.set(player.getId(), 0);
    }

    const slow = this.playerSlow.get(player.getId());
    if (slow === undefined || slow >= MAX_ICE_SLOW) return;
    
    const slowDiff = MAX_ICE_SLOW - slow;

    this.playerSlow.set(player.getId(), MAX_ICE_SLOW);
    player.setSpeed(player.getSpeed() - slowDiff);
  }

  public override update(state: PassiveState, players: Player[]){
    super.update(state, players);
    for (const [key, value] of this.playerSlow.entries()){
      const player = state.game.getPlayers().find(p => p.getId() === key);
      if (!player) return;

      if (value <= 0) continue;
      const slowReduce = Math.min(PER_TICK_UNSLOW, value);
      player.setSpeed(player.getSpeed() + slowReduce);
      this.playerSlow.set(player.getId(), value - slowReduce);
    }
  }

  public override destroy(state: PassiveState){
    super.destroy(state); 

    for (const [key, value] of this.playerSlow.entries()){
      const player = state.game.getPlayers().find(p => p.getId() === key);
      if (!player) return;
      player.setSpeed(player.getSpeed() + value);
    }
  }
}
