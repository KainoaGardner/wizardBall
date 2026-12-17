import { Ability } from "./ability";
import type { AbilityState } from "./ability";

import { STEP } from "../../utils/global.ts";

export enum ABILITY_SLOT {
  Ability1 = "ability1",
  Ability2 = "ability2",
  Ability3 = "ability3",
}

export class AbilityManager {
  private slots: Map<ABILITY_SLOT, Ability>;
  private cooldowns: Map<string, number> = new Map();

  constructor(slots: Map<ABILITY_SLOT, Ability>){
    this.slots = slots;
  }

  public activate(slot: ABILITY_SLOT, state: AbilityState): boolean{
    const ability = this.slots.get(slot);
    if (!ability) return false;

    const cooldown = this.cooldowns.get(ability.getDefinition().id) ?? 0;
    if (cooldown > 0) return false;
    
    const used = ability.activate(state);
    if (!used) return false; 

    this.cooldowns.set(ability.getDefinition().id, ability.getDefinition().cooldown * (1 / STEP))
    return true;
  }

  public update(state: AbilityState){
    for (const [id, cooldown] of this.cooldowns){
      if (cooldown > 0){
        this.cooldowns.set(id, cooldown - 1);
      }
    }

    for (const ability of this.slots.values()){
      ability.update(state);
    }
  }

  public getCooldowns(){
    return this.cooldowns;
  }

  public setCooldown(abilitySlot: ABILITY_SLOT, cooldown: number){
    const ability = this.slots.get(abilitySlot);
    if (!ability) return;

    this.cooldowns.set(ability.getDefinition().id, cooldown);
  }

  public hasAbility(id: string){
    for (const ability of this.slots.values()){
      if (ability.getDefinition().id === id) return true;
    }
    return false;
  }
  
  public setSlot(slot: ABILITY_SLOT, ability: Ability){
    this.slots.set(slot, ability);
  }
}
