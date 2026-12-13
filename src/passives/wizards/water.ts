// -PASSIVE
// 1. Frostbite: 
//   impacts leave slowing ice path
//
// 2. Frost: 
//   balls freeze anything it touches
//
// 3. Ice Skates
//   player slids around the arena like on ice rink: 


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import type { BallConstruct } from '../../balls/types.ts';
import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';
import { FREEZE_TYPE } from '../../utils/global.ts';

import { IceArea } from '../../areas/ice.ts';
import { AREA_TYPE } from '../../areas/area.ts';

export const ICE_SKATE_EXTRA_SPEED = -1000;
export const ICE_SKATE_EXTRA_AIR_RESIST = -5.0;

export const FROST_FREEZE_TIME = 60 * 0.5;

export const FROSTBITE_SIZE = 150;
export const FROSTBITE_COLOR = 0xc7ecee;
export const FROSTBITE_LIFETIME = 60 * 3;
export const FROSTBITE_PER_TICK_DAMAGE = 5;

export const iceSkates: PassiveDefinition = {
  id: "iceskates",
  name: "Ice Skates",
  description: "Move across the arena with increased momentum and reduced friction",

  equip(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    player.setSpeed(player.getSpeed() + ICE_SKATE_EXTRA_SPEED);
    player.setAirResist(player.getAirResist() + ICE_SKATE_EXTRA_AIR_RESIST);
  }
}

export const frost: PassiveDefinition = {
  id: "frost",
  name: "frost",
  description: "Your balls freeze anything the come into contact with",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Frost);
  },

  onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Frost)) return;

    let otherPlayer;
    for (const player of state.game.getPlayers()){
      if (otherBody === player.getBody()){
        otherPlayer = player; 
        break;
      }
    }

    if (otherPlayer){
      otherPlayer.freeze(FROST_FREEZE_TIME, FREEZE_TYPE.Ice);
      return;
    }

    let otherBall;
    for (const ball of state.game.getBalls()){
      if (otherBody === ball.getBody()){
        otherBall = ball; 
        break;
      }
    }

    if (otherBall){
      otherBall.freeze(FROST_FREEZE_TIME, FREEZE_TYPE.Ice);
      return;
    }
  },

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Frost)) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    player.freeze(FROST_FREEZE_TIME, FREEZE_TYPE.Ice);
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Frost) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Frost);
    }
  }
}


export const frostbite: PassiveDefinition = {
  id: "frostbite",
  name: "Frostbite",
  description: "Your ball impacts leave behind icy areas that slow players who touch them",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Freeze);
  },

  onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Freeze) || ball.getState() !== BALL_STATE.Thrown) return;
    
    const ballPos = ball.getPosition();
    const areas = state.game.getAreas();
    const iceArea = new IceArea(0, AREA_TYPE.Fire, ballPos.x, ballPos.y, FROSTBITE_SIZE, FROSTBITE_COLOR, FROSTBITE_LIFETIME, FROSTBITE_PER_TICK_DAMAGE, state.game.getWorldContainer(), state.game.getApp());
    areas.push(iceArea);
  },

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Freeze)) return;

    const ballPos = ball.getPosition();
    const areas = state.game.getAreas();
    const iceArea = new IceArea(AREA_TYPE.Fire, ballPos.x, ballPos.y, FROSTBITE_SIZE, FROSTBITE_COLOR, FROSTBITE_LIFETIME, FROSTBITE_PER_TICK_DAMAGE, state.game.getWorldContainer(), state.game.getApp());
    areas.push(iceArea);
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Freeze) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Freeze);
    }
  }
}
