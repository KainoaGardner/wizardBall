import { Game } from '../game.ts';
import type { PLAYER_ID } from '../../utils/global.ts';

export interface AbilityState {
  game: Game,
  playerId: PLAYER_ID,
}

export interface AbilityDefinition {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  variables?: Record<string, number>;

  activate?: (state: AbilityState, variables: Record<string, number>) => boolean;
  update?: (state: AbilityState, variables: Record<string, number>) => void;
}

export class Ability {
  private definition: AbilityDefinition;
  private variables: Record<string, number> = {};

  constructor(definition: AbilityDefinition){
    this.definition = definition;
    this.variables = {...(definition.variables ?? {})}
  }

  public getDefinition(){
    return this.definition;
  }

  public activate(state: AbilityState): boolean{
    const result = this.definition.activate?.(state, this.variables);
    if (!result) return false;

    return true;
  }

  public update(state: AbilityState){
    this.definition.update?.(state, this.variables);
  }
}
