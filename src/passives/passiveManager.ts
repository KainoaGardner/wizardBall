import planck from 'planck';

import type { Ball } from "../balls/ball";
import type { Player } from "../player/player";
import { Passive } from "./passive";
import type { PassiveState } from "./passive";
import type { ABILITY_SLOT } from '../abilities/abilityManager';

export enum PASSIVE_SLOT {
  Passive1 = "passive1",
  Passive2 = "passive2",
  Passive3 = "passive2",
}

export class PassiveManager {
  private slots: Map<PASSIVE_SLOT, Passive>;

  constructor(slots: Map<PASSIVE_SLOT, Passive>){
    this.slots = slots;
  }

  public equip(state: PassiveState){
    for (const passive of this.slots.values()){
      passive.equip(state);
    }
  }

  public update(state: PassiveState){
    for (const passive of this.slots.values()){
      passive.update(state);
    }
  }

  public reset(state: PassiveState){
    for (const passive of this.slots.values()){
      passive.reset(state);
    }
  }

  public hasPassive(id: string){
    for (const passive of this.slots.values()){
      if (passive.getDefinition().id === id) return true;
    }
    return false;
  }
  
  public setSlot(slot: PASSIVE_SLOT, passive: Passive, state: PassiveState){
    this.slots.set(slot, passive);
  }

  public removeSlot(slot: PASSIVE_SLOT, state: PassiveState){
    const passive = this.slots.get(slot);

    if (!passive) return;

    this.slots.delete(slot);
  }

  public onThrow(state: PassiveState, ball: Ball){
    for (const passive of this.slots.values()){
      passive.onThrow(state, ball);
    }
  }

  public onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body){
    for (const passive of this.slots.values()){
      passive.onCollision(state, ball, otherBody);
    }
  }

  public onHit(state: PassiveState, ball: Ball){
    for (const passive of this.slots.values()){
      passive.onHit(state, ball);
    }
  }

  public onCatch(state: PassiveState, ball: Ball){
    for (const passive of this.slots.values()){
      passive.onCatch(state, ball);
    }
  }

  public onDrop(state: PassiveState, ball: Ball){
    for (const passive of this.slots.values()){
      passive.onDrop(state, ball);
    }
  }

  public onTakeDamage(state: PassiveState, damage: number){
    for (const passive of this.slots.values()){
      passive.onTakeDamage(state, damage);
    }
  }

  public onAbilityUse(state: PassiveState, abilitySlot: ABILITY_SLOT){
    for (const passive of this.slots.values()){
      passive.onAbilityUse(state, abilitySlot);
    }
  }
}
