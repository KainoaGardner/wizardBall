import { Player } from '../player/player.ts';
import { type PassiveState } from '../passives/passive.ts';

import { Application, Container } from 'pixi.js';

import { Area, AREA_TYPE } from './area.ts';

export const PATH_SPAWN_PAUSE = 5;
export const PATH_SIZE = 15;
export const PATH_COLOR = 0xe67e22;
export const PATH_LIFETIME = 60 * 1;
export const PATH_PER_TICK_DAMAGE = 0.5;

export class FireArea extends Area{
  private damage: number;

  constructor(
    id: number,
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
    super(id, type, x, y, size, color, lifetime, worldContainer, app);
    this.damage = damage;
  }

  public handleCollision(state: PassiveState, player: Player): void {
    player.takeDamage(state, this.damage);
  }
}
