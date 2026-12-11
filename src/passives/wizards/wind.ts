// -PASSIVE
// 1. Gust: 
//   move faster when holding a ball
//
// 2. Cyclone: 
//   balls curve towards enemy
//
// 3. Tempest:
//   your balls push others away
//   


import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import { BALL_EFFECT, BALL_STATE } from "../../balls/types.ts";


export const CYCLONE_PER_TICK_FORCE = 0.15;
export const TEMPEST_PER_TICK_FORCE = 0.25;
export const TEMPEST_MAX_DIST = 15;

export const GUST_SPEED_INCREASE = 750;

export const cyclone: PassiveDefinition = {
  id: "cyclone",
  name: "Cyclone",
  description: "Your balls curve towards nearby enemies.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Cyclone);
  },

  update(state: PassiveState, variables: Record<string, number>){
    const otherPlayer = state.game.getPlayers().find(p => p.getId() !== state.playerId);
    if (!otherPlayer) return;

    const playerPos = otherPlayer.getPosition();
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Cyclone)) continue;

      const ballPos = ball.getPosition();
      const dx = playerPos.x - ballPos.x;
      const dy = playerPos.y - ballPos.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      const dirX = dx / len;
      const dirY = dy / len;

      ball.setKnockbackSpeed(dirX * CYCLONE_PER_TICK_FORCE, dirY * CYCLONE_PER_TICK_FORCE);

      if (ball.getState() !== BALL_STATE.Neutral) continue;
      ball.removeEffect(BALL_EFFECT.Cyclone);
    }
  }
}

export const gust: PassiveDefinition = {
  id: "gust",
  name: "Gust",
  description: "Move faster while holding a ball.",

  variables: {
    speedIncrease: 0,
  },
  
  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    if (!player.getHolding()){
      if (variables.speedIncrease === GUST_SPEED_INCREASE){
        player.setSpeed(player.getSpeed() - GUST_SPEED_INCREASE);
        variables.speedIncrease = 0;
      }
    } else {
      if (variables.speedIncrease === 0){
        player.setSpeed(player.getSpeed() + GUST_SPEED_INCREASE);
        variables.speedIncrease = GUST_SPEED_INCREASE;
      }
    }
  }
}


export const tempest: PassiveDefinition = {
  id: "tempest",
  name: "Tempest",
  description: "Your balls create create wind that pushes nearby balls away.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Tempest);
  },

  update(state: PassiveState, variables: Record<string, number>){
    const tempestBalls = state.game.getBalls().filter(ball => ball.hasEffect(BALL_EFFECT.Tempest));

    for (const tempestBall of tempestBalls){
      const tempestBallPos = tempestBall.getPosition();

      for (const ball of state.game.getBalls()){
        if (ball.getId() === tempestBall.getId()) continue;

        const ballPos = ball.getPosition();
        const dx = ballPos.x - tempestBallPos.x;
        const dy = ballPos.y - tempestBallPos.y;

        const dist = dx * dx + dy * dy;
        if (dist > TEMPEST_MAX_DIST) continue;
        const len = Math.sqrt(dist);
        const dirX = dx / len;
        const dirY = dy / len;

        ball.setKnockbackSpeed(dirX * TEMPEST_PER_TICK_FORCE, dirY * TEMPEST_PER_TICK_FORCE);
      }

      if (tempestBall.getState() !== BALL_STATE.Neutral) continue;
      tempestBall.removeEffect(BALL_EFFECT.Tempest);
    }
  }
}
