// -PASSIVE
// 1. Miracle: 
//   chance to spawn ball near you
//
// 2. Purification: 
//   delete held enemy balls
//
// 3. Restoration:
//   passive healing 


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import type { BallConstruct } from '../../balls/types.ts';
import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';

import { PIXELS_PER_UNIT, TEAM_SIDE } from '../../../utils/global.ts';

export const MIRACLE_TIME = 60 * 10;
export const MIRACLE_BALL_MAX = 10;
export const MIRACLE_PER_BALL_CHANCE = 0.25;
export const MIRACLE_RING_RADIUS = 100;

export const PASSIVE_HEALING = 0.05;

export const miracle: PassiveDefinition = {
  id: "miracle",
  name: "Miracle",
  description: "Occasionally summons a ball near you.",

  variables: {
    miracleCounter: MIRACLE_TIME,
  },

  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
  
    variables.miracleCounter--;
    if (variables.miracleCounter > 0){
      return;
    }

    const playerPos = player.getPosition();
    const radius = MIRACLE_RING_RADIUS + player.getSize();

    let ballCount = 1;
    while (ballCount < MIRACLE_BALL_MAX && Math.random() < MIRACLE_PER_BALL_CHANCE){
      ballCount++;
    }

    for (let i = 0; i < ballCount; i++){
      const angle = (i / ballCount) * Math.PI * 2;

      const ballX = playerPos.x * PIXELS_PER_UNIT + Math.cos(angle) * radius;
      const ballY = playerPos.y * PIXELS_PER_UNIT + Math.sin(angle) * radius;

      let ballCon: BallConstruct = {
        x: ballX,
        y: ballY,
        state: BALL_STATE.Neutral,
        side: TEAM_SIDE.Neither,
      }
  
      const ball = state.game.getBallFactory().createBall(BALL_TYPE.Normal, ballCon, NORMAL_BALL_TYPE_CONST); 
      state.game.getWorldContainer().addChild(ball.getContainer());
      state.game.getPendingBalls().push(ball)
    }

    variables.miracleCounter = MIRACLE_TIME;
  }
}

export const restoration: PassiveDefinition = {
  id: "restoration",
  name: "Restoration",
  description: "Gradually restores your health over time.",

  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
    
    console.log("test")
    player.takeDamage(state, -PASSIVE_HEALING);

  }
}

export const purification: PassiveDefinition = {
  id: "purification",
  name: "Purification",
  description: "Your balls delete held enemy balls",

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


