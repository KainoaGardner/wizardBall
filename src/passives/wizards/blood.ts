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
import { BALL_STATE, BALL_EFFECT } from '../../balls/types.ts';

export const BLOOD_PACT_DAMAGE_BOOST = 20;
export const BLOOD_PACT_HEALTH_PENALTY = 20;

export const HIT_HEAL_RATIO = 0.75;

export const FRENZY_MAX_SPEED_BOOST = 1000;
export const FRENZY_MAX_DAMAGE_BOOST = 15;
export const FRENZY_MAX_COOLDOWN_PER_TICK = 0.1;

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

  variables: {
    speedIncrease: 0,
    lostHealthRatio: 0,
  },

  onThrow(state: PassiveState, ball: Ball, variables: Record<string, number>){
    ball.setExtraDamage(ball.getExtraDamage() + variables.lostHealthRatio * FRENZY_MAX_DAMAGE_BOOST);
  },
  
  update(state: PassiveState, variables: Record<string, number>){
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;

    const maxHealth = player.getResetHealth();
    const currHealth = player.getHealth();
  
    const healthRatio = currHealth / maxHealth;
    variables.lostHealthRatio = 1.0 - healthRatio;

    const addedSpeed = variables.lostHealthRatio * FRENZY_MAX_SPEED_BOOST;
    const addedTickSpeed = addedSpeed - variables.speedIncrease;
    player.setSpeed(player.getSpeed() + addedTickSpeed);
    variables.speedIncrease += addedTickSpeed;

    const cooldowns = player.getAbilityManager().getCooldowns();
    const cooldownTick = variables.lostHealthRatio * FRENZY_MAX_COOLDOWN_PER_TICK;

    for (const key of cooldowns.keys()){
      const cooldown = cooldowns.get(key)
      if (!cooldown) continue;
      const newCd = Math.max(0, cooldown - cooldownTick);
      cooldowns.set(key, newCd);
    }   

  }
}
