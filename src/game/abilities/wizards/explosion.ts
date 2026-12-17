import { Player } from '../../player/player.ts';
import { Ball } from '../../balls/ball.ts';
import type { PassiveState } from '../../passives/passive.ts';

export class Explosion {
  x: number;
  y: number;
  size: number;
  force: number;

  constructor(x: number, y: number, size: number, force: number){
    this.x = x;
    this.y = y;
    this.size = size;
    this.force = force;
  }

  public explosion(state: PassiveState, players: Player[], balls: Ball[]){
    for (const player of players){
      const playerPos = player.getPosition();
      const dx = playerPos.x - this.x;
      const dy = playerPos.y - this.y;

      let dist = dx * dx + dy * dy;

      if (dist === 0) dist = 0.01;

      const normalDist = dist / (this.force * this.force);
      const damage = (this.force * 7.5) / (1 + 100 * normalDist * normalDist);
      const force = this.force * (damage / 10);

      const dirX = dx / dist;
      const dirY = dy / dist;
    
      state.playerId = player.getId();
      player.setKnockbackSpeed(dirX * force, dirY * force);
      player.takeDamage(state, damage);
    }

    for (const ball of balls){
      const ballPos = ball.getPosition();
      const dx = ballPos.x - this.x;
      const dy = ballPos.y - this.y;

      let dist = dx * dx + dy * dy;

      const normalDist = dist / (this.force * this.force);
      const damage = (this.force * 10) / (1 + 100 * normalDist * normalDist);
      const force = this.force * (damage / 10);
  
      if (dist === 0) dist = 0.01;

      const dirX = dx / dist;
      const dirY = dy / dist;
    
      ball.setKnockbackSpeed(dirX * force, dirY * force);
    }
  }

}
