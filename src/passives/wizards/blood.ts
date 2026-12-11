// -PASSIVE
// 1. Blood pact: 
//   less health but more damage
//
// 2. Life Leech: 
//   heal when balls hit other players
//
// 3. Blood Frenzy:
//   more stats the lower health more speed damage cooldown


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import type { BallConstruct } from '../../balls/types.ts';
import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';

import { PIXELS_PER_UNIT, TEAM_SIDE } from '../../utils/global.ts';

export const BLOOD_PACT_DAMAGE_BOOST = 20;
export const BLOOD_PACT_HEALTH_PENALTY = 20;

export const HIT_HEAL_RATIO = 0.75;

export const bloodPact: PassiveDefinition = {
  id: "bloodpact",
  name: "Blood Pact",
  description: "Suffer less maximum health for increased damage.",

  equip(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    player.setHealth(player.getHealth() - BLOOD_PACT_HEALTH_PENALTY);
    player.setResetHealth(player.getResetHealth() - BLOOD_PACT_HEALTH_PENALTY);
  },

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setExtraDamage(ball.getExtraDamage() + BLOOD_PACT_DAMAGE_BOOST);
  },
}

export const lifeLeech: PassiveDefinition = {
  id: "lifeleech",
  name: "Life Leech",
  description: "Restore health whenever your balls hit an opponent.",

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const thrower = ball.getLastHeld();
    if (!thrower) return;

    thrower.takeDamage(state, -ball.getDamage() * HIT_HEAL_RATIO);
  },
}

export const bloodFrenzy: PassiveDefinition = {
  id: "bloodfrenzy",
  name: "Blood Frenzy",
  description: "Gain increased speed, damage, and reduced ability cooldowns as your health decreases.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Purify);
  },

  onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Purify)) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    let otherBall;
    for (const ball of state.game.getBalls()){
      if (otherBody === ball.getBody()){
        otherBall = ball; 
        break;
      }
    }

    if (!otherBall) return;
    if (otherBall.getSide() === player.getSide() || otherBall.getState() !== BALL_STATE.Held) return;

    otherBall.kill();
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Purify) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Purify);
    }
  }
}


