import { Player } from '../player/player.ts';
import { type PassiveState } from '../passives/passive.ts';

import { Application, Container } from 'pixi.js';

import { Area, AREA_TYPE } from './area.ts';

const MAX_ICE_SLOW = 2000;
const PER_TICK_UNSLOW = 25;

export const FROSTBITE_SIZE = 150;
export const FROSTBITE_COLOR = 0xc7ecee;
export const FROSTBITE_LIFETIME = 60 * 3;
export const FROSTBITE_PER_TICK_DAMAGE = 5;

export class IceArea extends Area{
  private damage: number;
  private playerSlow: Map<number, number> = new Map<number, number>();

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
    if (!this.playerSlow.has(player.getId())){
      this.playerSlow.set(player.getId(), 0);
    }

    const slow = this.playerSlow.get(player.getId());
    if (slow === undefined || slow >= MAX_ICE_SLOW) return;
    
    const slowDiff = MAX_ICE_SLOW - slow;

    const playerSpeed = player.getSpeed();
    if (playerSpeed - slowDiff < 0) return;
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
