// -PASSIVE
// 1. Heavyweight: 
//   gain much more health but slower
//
// 2. Boulder: 
//   balls are bigger but slower
//
// 3. Ironskin:
//   chace to not take damage from a hit: 


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import { BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';

export const HEAVYWEIGHT_HEALTH_BUFF = 50;
export const HEAVYWEIGHT_SLOW_DEBUFF = -1500;

export const BOULDER_SIZE_INCREASE_RATIO = 0.25;
export const BOULDER_SPEED_DECREASE_RATIO = 0.10;

export const IRONSKIN_MIN_DAMAGE = 10;
export const IRONSKIN_BLOCK_CHANCE = 0.25;

export const heavyweight: PassiveDefinition = {
  id: "heavyweight",
  name: "Heavyweight",
  description: "Greatly increase your maximum health, but move slower.",

  equip(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    player.setSpeed(player.getSpeed() + HEAVYWEIGHT_SLOW_DEBUFF);
    player.setHealth(player.getHealth() + HEAVYWEIGHT_HEALTH_BUFF);
    player.setResetHealth(player.getResetHealth() + HEAVYWEIGHT_HEALTH_BUFF);
  }
}

export const boulder: PassiveDefinition = {
  id: "boulder",
  name: "Boulder",
  description: "Your balls become larger but move slower.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const sizeIncrease = ball.getSize() * BOULDER_SIZE_INCREASE_RATIO;
    ball.setExtraSize(sizeIncrease);
    ball.setExtraSpeed(-ball.getSpeed() * BOULDER_SPEED_DECREASE_RATIO);
  },
}


export const ironskin: PassiveDefinition = {
  id: "ironskin",
  name: "Ironskin",
  description: "Gain a chance to completely negate incoming damage.",

  onTakeDamage(state: PassiveState, damage: number, variables: Record<string, number>){
    if (damage < IRONSKIN_MIN_DAMAGE) return;

    const roll = Math.random();
    if (roll > IRONSKIN_BLOCK_CHANCE) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    console.log("IRONSKIN BLOCK");
    player.setHealth(player.getHealth() + damage);
  },
}
