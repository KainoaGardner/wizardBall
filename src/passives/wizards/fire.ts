// -PASSIVE
// 1. Scorch: 
//   burn damage on ball
//
// 2. Combustion: 
//   balls explode on every impact (cant bounce small explosion)
//
// 3. Scorching Path: 
//   ball burn trail


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import type { BallConstruct } from '../../balls/types.ts';
import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';
import { EXPLOSION_SIZE } from "../../abilities/wizards/fire.ts";
import { AREA_TYPE } from './area.ts';
import { FireArea } from '../../areas/area.ts';

export const SCORCH_DAMAGE = 10;

export const PATH_SPAWN_PAUSE = 5;
export const PATH_SIZE = 15;
export const PATH_COLOR = 0xe67e22;
export const PATH_LIFETIME = 60 * 1;
export const PATH_PER_TICK_DAMAGE = 0.5;

export const scorch: PassiveDefinition = {
  id: "scorch",
  name: "Scorch",
  description: "Your balls deal burn damage over time on hit",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Burn);
  },

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Burn)) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
    
    ball.removeEffect(BALL_EFFECT.Burn);
    player.setBurnDamage(player.getBurnDamage() + SCORCH_DAMAGE);
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Burn) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Burn);
    }
  }
}

export const combustion: PassiveDefinition = {
  id: "combustion",
  name: "Combustion",
  description: "Your balls explode on impact",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Explosion);
  },

  onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Explosion)) return;

    ball.explode(state.game.getExplosion(), EXPLOSION_SIZE.Small, EXPLOSION_SIZE.Small);
  },

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Explosion)) return;

    ball.removeEffect(BALL_EFFECT.Explosion);
    ball.explode(state.game.getExplosion(), EXPLOSION_SIZE.Small, EXPLOSION_SIZE.Small);
  },
}

export const infernalPath: PassiveDefinition = {
  id: "infernalpath",
  name: "Infernal Path",
  description: "Your balls leave behind a trail of fire that burns anyone who touches it",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.FirePath);
  },

  update(state: PassiveState, variables: Record<string, number>){
    variables.spawnCounter--;
    if (variables.spawnCounter <= 0){
      variables.spawnCounter = PATH_SPAWN_PAUSE;
    } 
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    const areas = state.game.getAreas();

    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.FirePath)) continue;

      if (ball.getState() === BALL_STATE.Neutral) {
        ball.removeEffect(BALL_EFFECT.FirePath);
        continue;
      }

      if (ball.getSide() !== player.getSide()) continue;
      if (ball.getState() !== BALL_STATE.Thrown) continue;

      if (ball.getAliveTime() % PATH_SPAWN_PAUSE !== 0) continue;
      const ballPos = ball.getPosition();

      const fireArea = new FireArea(AREA_TYPE.Fire, ballPos.x, ballPos.y, PATH_SIZE, PATH_COLOR, PATH_LIFETIME, PATH_PER_TICK_DAMAGE, state.game.getWorldContainer(), state.game.getApp());
      areas.push(fireArea);
    }
  },
}
