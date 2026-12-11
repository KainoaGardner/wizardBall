// -PASSIVE
// 1. Vitality: 
//   catching ball heals you
//
// 2. Thorns: 
//   catching ball damages opponet
//
// 3. Overcharge:
//   after catching ball that ball does more damage and faster 

import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import type { BallConstruct } from '../../balls/types.ts';
import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';

export const CATCH_HEALTH_RATIO = 0.5;
export const CATCH_DAMAGE_RATIO = 0.75;

export const CATCH_DAMAGE_BUFF_RATIO = 0.25;
export const CATCH_SPEED_BUFF_RATIO = 0.25;

export const vitality: PassiveDefinition = {
  id: "vitality",
  name: "vitality",
  description: "Catching a ball restores a portion of your health.",

  onCatch(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
    
    player.takeDamage(state, -ball.getDamage() * CATCH_HEALTH_RATIO);
  }
}

export const thorns: PassiveDefinition = {
  id: "thorns",
  name: "Thorns",
  description: "Catching a ball deals damage to the thrower",

  onCatch(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    const thrower = ball.getLastHeld();
    if (!thrower) return;
    
    thrower.takeDamage(state, ball.getDamage() * CATCH_DAMAGE_RATIO);
  }
}


export const overcharge: PassiveDefinition = {
  id: "overcharge",
  name: "Overcharge",
  description: "Balls you catch gain increased speed and damage",

  onCatch(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
    
    ball.setDamage(ball.getDamage() + ball.getDamage() * CATCH_DAMAGE_BUFF_RATIO);
    ball.setSpeed(ball.getSpeed() + ball.getSpeed() * CATCH_DAMAGE_BUFF_RATIO);
  }
}
