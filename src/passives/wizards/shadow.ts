// -PASSIVE
// 1. Spectral: 
//   dont collide with other balls
//
// 2. Illusion: 
//   balls disappear when in air for time reappear on bounce
//
// 3. Darkness: 
//   balls blind player hit

import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';
import { BALL_EFFECT, BALL_STATE } from '../../balls/types';
import { COLLISION_GROUPS } from '../../utils/physics';

export const DARKNESS_TIME = 60 * 1;
export const INVIS_TIME = 15;

export const spectral: PassiveDefinition = {
  id: "spectral",
  name: "Spectral",
  description: "Your balls pass through other balls.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Spectral);

    const body = ball.getBody();
    for (let fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) {
      fixture.setFilterData({
        categoryBits: COLLISION_GROUPS.Ball,
        maskBits: COLLISION_GROUPS.Wall | COLLISION_GROUPS.Player,
        groupIndex: 0,
      });
    }
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Spectral) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Spectral);
    
      if (ball.getType()) return;

      const body = ball.getBody();
      for (let fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) {
        fixture.setFilterData({
          categoryBits: COLLISION_GROUPS.Ball,
          maskBits: COLLISION_GROUPS.Wall | COLLISION_GROUPS.Ball | COLLISION_GROUPS.Player,
          groupIndex: 0,
        });
      }

    }
  }
}

export const illusion: PassiveDefinition = {
  id: "illusion",
  name: "Illusion",
  description: "Your balls disappear for a moment after thrown.",

  variables: {
    invisCounter: 0,
  },

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Illusion);
    ball.setInvis(true);
    variables.invisCounter = INVIS_TIME;
  },

  update(state: PassiveState, variables: Record<string, number>){
    if (variables.invisCounter > 0){
      variables.invisCounter--;
      return;
    }

    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Illusion)) continue;

      ball.removeEffect(BALL_EFFECT.Illusion);
      ball.setInvis(false);
    }
  }
}

export const darkness: PassiveDefinition = {
  id: "darkness",
  name: "Darkness",
  description: "Your balls blind opponents when they hit them.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setEffect(BALL_EFFECT.Darkness);
  },

  onHit(state: PassiveState, ball: Ball, variables: Record<string, number>){
    if (!ball.hasEffect(BALL_EFFECT.Darkness)) return;

    const hitPlayer = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!hitPlayer) return;
    
    ball.removeEffect(BALL_EFFECT.Darkness);
    console.log("blind")
  },

  update(state: PassiveState, variables: Record<string, number>){
    for (const ball of state.game.getBalls()){
      if (!ball.hasEffect(BALL_EFFECT.Darkness) || ball.getState() !== BALL_STATE.Neutral) continue;

      ball.removeEffect(BALL_EFFECT.Darkness);
    }
  }
}
