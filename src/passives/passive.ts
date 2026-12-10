import planck from 'planck';

import { Player, PLAYER_ID } from '../player/player.ts';
import { Game } from '../game.ts';
import type { Ball } from '../balls/ball.ts';

export interface PassiveState {
  game: Game,
  playerId: PLAYER_ID,
}

export interface PassiveDefinition {
  id: string;
  name: string;
  description: string;

  variables?: Record<string, number>;

  equip?: (state: PassiveState, variables: Record<string, number>) => void;

  onThrow?: (state: PassiveState, ball: Ball, variables: Record<string, number>) => void;
  onCollision?: (state: PassiveState, ball: Ball, otherBody: planck.Body, variables: Record<string, number>) => void;
  onHit?: (state: PassiveState, ball: Ball, variables: Record<string, number>) => void;
  onCatch?: (state: PassiveState, ball: Ball, variables: Record<string, number>) => void;

  update?: (state: PassiveState, variables: Record<string, number>) => void;
}

export class Passive {
  private definition: PassiveDefinition;
  private variables: Record<string, number> = {};

  constructor(definition: PassiveDefinition){
    this.definition = definition;
    this.variables = {...(definition.variables ?? {})}
  }

  public getDefinition(){
    return this.definition;
  }

  public equip(state: PassiveState): void{
    this.definition.equip?.(state, this.variables);
  }

  public update(state: PassiveState){
    this.definition.update?.(state, this.variables);
  }

  public onThrow(state: PassiveState, ball: Ball){
    this.definition.onThrow?.(state, ball, this.variables);
  }

  public onCollision(state: PassiveState, ball: Ball, otherBody: planck.Body){
    this.definition.onCollision?.(state, ball, otherBody, this.variables);
  }

  public onHit(state: PassiveState, ball: Ball){
    this.definition.onHit?.(state, ball, this.variables);
  }

  public onCatch(state: PassiveState, ball: Ball){
    this.definition.onCatch?.(state, ball, this.variables);
  }

}
