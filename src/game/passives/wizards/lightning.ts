// -PASSIVE
// 1. Voltage: 
//   balls faster and smaller
//
// 2. Surge: 
//   speed after ball throw / catch / drop
//
// 3. Flash:
//   move faster when not holding a ball
//   


import type { PassiveDefinition, PassiveState } from "../passive";

import { Ball } from '../../balls/ball.ts';

export const VOLTAGE_SIZE_DECREASE_RATIO = 0.15;
export const VOLTAGE_SPEED_INCREASE_RATIO = 0.15;

export const SURGE_SPEED_INCREASE = 3000;
export const SURGE_SPEED_PER_TICK_LOSS = 50;

export const FLASH_SPEED_INCREASE = 1000;

export const voltage: PassiveDefinition = {
  id: "voltage",
  name: "Voltage",
  description: "Your balls become smaller and travel faster.",

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const sizeIncrease = ball.getSize() * VOLTAGE_SIZE_DECREASE_RATIO;
    ball.setExtraSize(-sizeIncrease);
    ball.setExtraSpeed(ball.getSpeed() * VOLTAGE_SPEED_INCREASE_RATIO);
  },
}

export const flash: PassiveDefinition = {
  id: "flash",
  name: "Flash",
  description: "Move faster while not holding a ball.",

  variables: {
    speedIncrease: 0,
  },
  
  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    if (player.getHolding()){
      if (variables.speedIncrease === FLASH_SPEED_INCREASE){
        player.setSpeed(player.getSpeed() - FLASH_SPEED_INCREASE);
        variables.speedIncrease = 0;
      }
    } else {
      if (variables.speedIncrease === 0){
        player.setSpeed(player.getSpeed() + FLASH_SPEED_INCREASE);
        variables.speedIncrease = FLASH_SPEED_INCREASE;
      }
    }
  }
}


export const surge: PassiveDefinition = {
  id: "surge",
  name: "Surge",
  description: "Gain a burst of movement speed after throwing, catching, or dropping a ball.",

  variables: {
  speedIncrease: 0,
  },
  
  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    variables.speedIncrease += SURGE_SPEED_INCREASE;
    player.setSpeed(player.getSpeed() + SURGE_SPEED_INCREASE);
  },

  onCatch(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    variables.speedIncrease += SURGE_SPEED_INCREASE;
    player.setSpeed(player.getSpeed() + SURGE_SPEED_INCREASE);
  },

  onDrop(state: PassiveState, ball: Ball, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    variables.speedIncrease += SURGE_SPEED_INCREASE;
    player.setSpeed(player.getSpeed() + SURGE_SPEED_INCREASE);
  },

  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    if (variables.speedIncrease > 0){
      variables.speedIncrease -= SURGE_SPEED_PER_TICK_LOSS;
      player.setSpeed(player.getSpeed() - SURGE_SPEED_PER_TICK_LOSS);
    }
  }

}
