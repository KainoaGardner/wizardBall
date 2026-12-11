// -PASSIVE
// 1. Chronomancy: 
//   cooldowns go down faster
//
// 2. Paradox: 
//   chance survive with 1 health on a hit that would kill you
//
// 3. Borrowed Time: 
//   damage goes down over time rather than all at once (deaths dance)


import planck from 'planck';

import type { PassiveDefinition, PassiveState } from "../passive";

import type { ABILITY_SLOT } from '../../abilities/abilityManager';

export const BORROWED_TIME_DAMAGE_PER_TICK = 0.5;
export const BORROWED_TIME_MIN_DAMAGE = 5;

export const CHRONOMANCY_COOLDOWN_PER_TICK = 0.25;

export const PARADOX_COOLDOWN = 60 * 10;
export const PARADOX_MIN_DAMAGE = 5;

export const chronomancy: PassiveDefinition = {
  id: "chronomancy",
  name: "Chronomancy",
  description: "Your ability cooldowns recover faster.",

  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    const cooldowns = player.getAbilityManager().getCooldowns();

    for (const key of cooldowns.keys()){
      const cooldown = cooldowns.get(key)
      if (!cooldown) continue;
      const newCd = Math.max(0, cooldown - CHRONOMANCY_COOLDOWN_PER_TICK);
      cooldowns.set(key, newCd);
    }
  },
}

export const paradox: PassiveDefinition = {
  id: "paradox",
  name: "Paradox",
  description: "Survive with 1 health on a fatal hit",

  variables: {
    paradoxTimer: 0,
  },

  update(state: PassiveState, variables: Record<string, number>){
    if (variables.paradoxTimer <= 0) return;
    variables.paradoxTimer--;
    console.log(variables.paradoxTimer)
  },

  onTakeDamage(state: PassiveState, damage: number, variables: Record<string, number>){
    if (variables.paradoxTimer > 0) return;

    if (damage < 0) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    if (player.getHealth() - damage <= 0){
      player.setHealth(damage + 1);
      console.log("paradox")
      variables.paradoxTimer = PARADOX_COOLDOWN;
    }
  },
}

export const borrowedTime: PassiveDefinition = {
  id: "borrowedtime",
  name: "Borrowed Time",
  description: "Incoming damage is spread over time instead of being dealt all at once.",

  variables: {
    damage: 0,
  },

  // reset(state: PassiveState, variables: Record<string, number>){
  //
  // }

  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    if (variables.damage === 0) return;    

    variables.damage = Math.max(0, variables.damage - BORROWED_TIME_DAMAGE_PER_TICK);
    if (player.getHealth() - BORROWED_TIME_DAMAGE_PER_TICK <= 0) variables.damage = 0;
    player.takeDamage(state, BORROWED_TIME_DAMAGE_PER_TICK);
  },

  onTakeDamage(state: PassiveState, damage: number, variables: Record<string, number>){
    if (damage < BORROWED_TIME_MIN_DAMAGE) return;

    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    player.setHealth(player.getHealth() + damage);
    variables.damage += damage;
  },
}
