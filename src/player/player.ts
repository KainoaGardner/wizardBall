import planck, { MouseJoint } from 'planck';
import { Application, Container, Sprite, Texture } from 'pixi.js';

import { Game } from '../game.ts';
import { Physics } from '../utils/physics.ts';

import { Ball } from '../balls/ball.ts';
import { BALL_STATE } from '../balls/types.ts';
import type { BasicBallState } from '../balls/types.ts';

import type { InputKeys, InputMouse } from '../input/input.ts';

import { createCircleTexture } from '../utils/texture.ts';
import { FREEZE_TYPE, PIXELS_PER_UNIT, SLEEP_TYPE, TEAM_SIDE } from '../utils/global.ts';

import { AbilityManager } from '../abilities/abilityManager';
import { ABILITY_SLOT } from '../abilities/abilityManager';
import type { Ability, AbilityDefinition, AbilityState } from "../abilities/ability";

import { PassiveManager } from '../passives/passiveManager';
import { PASSIVE_SLOT } from '../passives/passiveManager';
import type { Passive, PassiveDefinition, PassiveState } from "../passives/passive";

import { BallFactory } from '../balls/ballFactory.ts';
import { shadowCast } from '../abilities/wizards/shadow.ts';
import { REWIND_FRAME_SIZE } from '../abilities/wizards/time.ts';


export const DEFAULT_HEALTH = 100;
const CATCH_SQUARED_DIST = 3;
const CATCH_ANGLE_BOUNDS = Math.PI / 8;
const CATCH_COOLDOWN = 30;

const BURN_TICK_COUNT = 5;

export interface PlayerState {
  id: number;
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  mosX: number;
  mosY: number;
  invis: boolean;
  holdingId: number | null;
}

export enum PLAYER_ID {
  P1,
  P2,
}

export interface PlayerAbilityConstruct {
  slots: Map<ABILITY_SLOT, Ability>;
}

export interface PlayerPassiveConstruct {
  slots: Map<PASSIVE_SLOT, Passive>;
}

export interface PlayerConstruct {
  id: PLAYER_ID,
  x: number,
  y: number,
  size: number,
  speed: number,
  health: number,
  airResist: number,
  color: number,
  side: TEAM_SIDE,
}

export class Player {
  private id: PLAYER_ID;
  private container: Container;
  private sprite: Sprite;
  private body: planck.Body;
  private abilityManager: AbilityManager;
  private passiveManager: PassiveManager;

  private size: number;
  private color: number;
  private speed: number;

  private health: number;
  private sheild: number = 0;

  private airResist: number;
  private holding: Ball | null = null;

  private invisible: boolean = false;

  private side: TEAM_SIDE;

  private burnDamage: number = 0;
  private burnTick: number = BURN_TICK_COUNT;

  private knockbackSpeedX: number = 0;
  private knockbackSpeedY: number = 0;

  private resetSpeed: number;
  private resetX: number;
  private resetY: number;
  private resetHealth: number;

  private freezeDuration: number = 0;
  private frozen: FREEZE_TYPE = FREEZE_TYPE.Unfrozen;
  private frozenVX: number = 0;
  private frozenVY: number = 0;

  private invincibleDuration: number = 0;

  private mosX: number = 0;
  private mosY: number = 0;

  private alive: boolean = true;

  private sleep: SLEEP_TYPE = SLEEP_TYPE.Awake;

  private catchCooldown: number = CATCH_COOLDOWN;

  private lastThrow: BasicBallState | null = null;

  private posHistory: {x: number, y: number}[] = [];

  constructor(
    p: PlayerConstruct,
    abilities: PlayerAbilityConstruct,
    passives: PlayerPassiveConstruct,
    physics: Physics, 
    app: Application,
  ) {

    this.id = p.id;
    this.size = p.size;
    this.color = p.color;
    this.speed = p.speed;

    this.health = p.health;

    this.resetHealth = p.health;

    this.side = p.side;

    this.container = new Container();
    this.container.x = p.x;
    this.container.y = p.y;

    this.container.zIndex = 1;

    const circleTex = createCircleTexture(app, p.size, p.color);
    this.sprite = new Sprite(circleTex);
    this.sprite.anchor.set(0.5);
    this.container.addChild(this.sprite);

    this.body = physics.createPlayerBody(p.x, p.y, p.size);
    this.airResist = p.airResist;

    this.body.setLinearDamping(p.airResist);

    this.resetSpeed = p.speed;
    this.resetX = p.x / PIXELS_PER_UNIT;
    this.resetY = p.y / PIXELS_PER_UNIT;
    this.resetHealth = p.health;

    this.abilityManager = new AbilityManager(abilities.slots);
    this.passiveManager = new PassiveManager(passives.slots);
  }

  public reset(){
    this.holding = null;
    this.setPosition(this.resetX, this.resetY);
    this.setVelocity(0, 0);
    this.health = this.resetHealth;
    this.burnDamage = 0;
    this.burnTick = BURN_TICK_COUNT;
  }

  public getId(){
    return this.id;
  }

  public getLastThrow(){
    return this.lastThrow;
  } 

  public getPosHistory(){
    return this.posHistory;
  }

  public getSize(){
    return this.size;
  }

  public getSide(){
    return this.side;
  }

  public getHolding(){
    return this.holding;
  }

  public getBurnDamage(){
    return this.burnDamage;
  }

  public setBurnDamage(damage: number){
    this.burnDamage = damage;
  }

  public getSleep(){
    return this.sleep;
  }

  public setSleep(sleep: SLEEP_TYPE){
    this.sleep = sleep;
  }

  public setHolding(ball: Ball | null){
    this.holding = ball;
  }

  public getContainer(){
    return this.container;
  }

  public getBody(){
    return this.body; 
  }

  public getColor(){
    return this.color; 
  }

  public getInvis(){
    return this.invisible;
  }

  public setInvis(invis: boolean){
    this.invisible = invis; 
  }

  public getHealth(){
    return this.health;
  }

  public getResetHealth(){
    return this.resetHealth;
  }

  public setHealth(health: number){
    this.health = health;
  }

  public setResetHealth(health: number){
    this.resetHealth = health;
  }

  public getPlayerState(): PlayerState {
    const pos = this.body.getPosition();
    const vel = this.body.getLinearVelocity();
    const holdingId = this.holding ? this.holding.getId() : null;

    return {
      id: this.id,
      x: pos.x,
      y: pos.y,
      angle: this.body.getAngle(),
      vx: vel.x,
      vy: vel.y,
      mosX: this.mosX,
      mosY: this.mosY,
      invis: this.invisible,
      holdingId: holdingId,
    };
  }

  public getNormalHealth(){
    return this.health / this.resetHealth;
  }

  public setPlayerState(playerState: PlayerState, balls: Ball[]){
    this.setPosition(playerState.x, playerState.y);
    this.setAngle(playerState.angle);
    this.setVelocity(playerState.vx, playerState.vy);
    this.setMosPos(playerState.mosX, playerState.mosY)
    this.invisible = playerState.invis;

    const held = balls.find(ball => ball.getId() === playerState.holdingId)
    if (!held) this.holding = null;
    else this.holding = held;
  }

  public setMosPos(mosX: number, mosY: number){
    this.mosX = mosX;
    this.mosY = mosY;
  }

  public getPosition(){
    return this.body.getPosition();
  }

  public getMosPos(){
    return {x: this.mosX, y: this.mosY}
  }

  public setPosition(x: number, y: number){
    this.body.setPosition(new planck.Vec2(x, y));
  }

  public setKnockbackSpeed(vx: number, vy: number){
    this.knockbackSpeedX = vx;
    this.knockbackSpeedY = vy;
  }

  public setAngle(angle: number){
    this.body.setAngle(angle);
  }

  public setSpeed(speed: number){
    this.speed = speed;
  }

  public getAirResist(){
    return this.airResist;
  }

  public setAirResist(airResist: number){
    this.airResist = airResist;
    this.body.setLinearDamping(this.airResist);
  }

  public getSpeed(){
    return this.speed;
  }

  public getBaseSpeed(){
    return this.resetSpeed;
  }

  public getAbilityManager(){
    return this.abilityManager;
  }

  public getPassiveManager(){
    return this.passiveManager;
  }

  public setVelocity(vx: number, vy: number){
    this.body.setLinearVelocity(new planck.Vec2(vx, vy));
  }

  public takeDamage(state: PassiveState, damage: number){
    if (this.invincibleDuration) return;
    
    this.passiveManager.onTakeDamage(state, damage);
    this.health = Math.min(Math.max(this.health - damage, 0), this.resetHealth); 
  }

  private hit(state: PassiveState, ball: Ball){
    if (ball.getSleep()) return;
    if (!(ball.getState() === BALL_STATE.Thrown && ball.getSide() !== this.side)) return;

    const lastHeld = ball.getLastHeld();
    this.takeDamage(state, ball.getDamage());
    ball.setJustHit();
    ball.resetBall();

    if (!lastHeld) return;
  
    lastHeld.passiveManager.onHit(state, ball);
  }

  private updateAngle(mousePos: InputMouse){
    const pos = this.body.getPosition();
    const scaledMousePos = {x: mousePos.x / PIXELS_PER_UNIT, y: mousePos.y / PIXELS_PER_UNIT};
    this.mosX = scaledMousePos.x;
    this.mosY = scaledMousePos.y;
    const angle = Math.atan2(scaledMousePos.y - pos.y, scaledMousePos.x - pos.x);
    this.setAngle(angle);
  }

  private catchUpdate(){
    if (this.catchCooldown <= 0) return;
    this.catchCooldown = Math.max(this.catchCooldown - 1, 0);
  }

  private catchBall(inputKeys: InputKeys, state: PassiveState, balls: Ball[]){
    this.catchUpdate();

    if (this.holding !== null || !inputKeys.catch) return;
    if (this.catchCooldown > 0) return;

    this.catchCooldown = CATCH_COOLDOWN;

    let caughtBall = null;
    let minDist = Number.POSITIVE_INFINITY;
    for (const ball of balls){
      if (ball.getState() !== BALL_STATE.Thrown || ball.getSide() === this.side) continue;
      if (ball.getSleep()) continue;
      
      const ballPos = ball.getPosition();
      const playerPos = this.getPosition();

      let dist = planck.Vec2.distanceSquared(ballPos, playerPos);
      const scaledBallSize = ball.getSize() / PIXELS_PER_UNIT;
      const scaledPlayerSize = this.size / PIXELS_PER_UNIT;
      dist -= scaledBallSize * scaledBallSize;
      dist -= scaledPlayerSize * scaledPlayerSize;
      if (dist > CATCH_SQUARED_DIST) continue;

      const dx = ballPos.x - playerPos.x;
      const dy = ballPos.y - playerPos.y;
      const angleToBall = Math.atan2(dy, dx);
      let angleDiff = (angleToBall - this.body.getAngle()) % (Math.PI * 2);

      if (angleDiff > Math.PI / 2) angleDiff -= Math.PI;
      if (angleDiff < -Math.PI / 2) angleDiff += Math.PI;

      if (!(Math.abs(angleDiff) <= CATCH_ANGLE_BOUNDS)) continue;

      if (dist < minDist){
        minDist = dist;
        caughtBall = ball;
      }

    }

    if (!caughtBall) return;

    this.passiveManager.onCatch(state, caughtBall);

    this.holding = caughtBall;
    this.holding.pickup(this, this.side, this.color);

  }

  private pickupBall(ball: Ball){
    if (this.holding !== null) return;
    if (ball.getSleep() === SLEEP_TYPE.Ice) return;
    if (ball.getState() === BALL_STATE.Held) return;
    if (ball.getState() === BALL_STATE.Thrown && ball.getSide() !== this.side) return;
    if (!ball.canPickup()) return;

    ball.pickup(this, this.side, this.color);
    this.holding = ball;

    if (this.invisible){
      this.holding.setInvis(true);
    }
  }

  private setLastThrow(ball: Ball){
    if (!this.abilityManager.hasAbility("shadowcast") && !this.abilityManager.hasAbility("revert")) return;

    this.lastThrow = ball.getBasicBallState();
    const vel = this.body.getLinearVelocity();
    this.lastThrow.angle = this.body.getAngle();
    this.lastThrow.vx = vel.x;
    this.lastThrow.vy = vel.y;
  }

  private throwBall(inputKeys: InputKeys, state: PassiveState){
    if (!this.holding || !inputKeys.throw) return;
    
    const ball = this.holding;
    this.holding = null;
    ball.throw(this.body.getAngle(), this.color);
    this.passiveManager.onThrow(state, ball)

    this.setLastThrow(ball);
  }

  private dropBall(inputKeys: InputKeys, state: PassiveState){
    if (!this.holding || !inputKeys.drop) return;
    
    const ball = this.holding;
    ball.resetBall();
    ball.setVelocity(0, 0);
    this.passiveManager.onDrop(state, ball);
    this.holding = null;
  }

  public handleCollision(otherBody: planck.Body, balls: Ball[], state: PassiveState){
    state.playerId = this.id;
    const ball = balls.find(
      ball => ball.getBody() === otherBody
    );
    
    if (!ball) return;

    this.pickupBall(ball);
    this.hit(state, ball);
  }

  private setFrozenVelocity(x: number, y: number){
    this.frozenVX = x;
    this.frozenVY = y;
  }

  private getFrozenVelocity(){
    return {vx: this.frozenVX, vy: this.frozenVY};
  }

  public freeze(duration: number, type: FREEZE_TYPE){
    this.freezeDuration = duration;
    this.frozen = type;
    const velocity = this.body.getLinearVelocity();
    this.setFrozenVelocity(velocity.x, velocity.y);
    if (type === FREEZE_TYPE.Ice) this.setSleep(SLEEP_TYPE.Ice);
    else if (type === FREEZE_TYPE.Time) this.setSleep(SLEEP_TYPE.Time);

    this.body.setType("static");
  }

  public unfreeze(){
    if (!this.frozen) return;
    this.frozen = FREEZE_TYPE.Unfrozen;

    this.body.setType("dynamic");
    this.setSleep(SLEEP_TYPE.Awake);
    const velocity = this.getFrozenVelocity();
    this.setVelocity(velocity.vx, velocity.vy);
    this.setFrozenVelocity(0, 0);
  }

  public setInvincible(duration: number){
    this.invincibleDuration = duration;
  }

  private updateIncvincible(){
    if (this.invincibleDuration <= 0) return;
    this.invincibleDuration = Math.max(this.invincibleDuration - 1, 0);
  }

  
  private updateHeld(){
    if (!this.holding) return;

    const pos = this.body.getPosition();
    const ballSize = this.holding.getSize();
    const scaledPlayerSize = this.size / PIXELS_PER_UNIT;
    const scaledBallSize = ballSize / PIXELS_PER_UNIT;
    const radius = (scaledPlayerSize + scaledBallSize) * 1.1;

    const ballX = pos.x + Math.cos(this.body.getAngle()) * radius;
    const ballY = pos.y + Math.sin(this.body.getAngle()) * radius;
    this.holding.setPosition(ballX, ballY);
    this.holding.setVelocity(0, 0);
  }

  private updateMove(dt: number, keyInput: InputKeys){
    const dir = new planck.Vec2(0, 0);
    const speedDt = this.speed * dt;

    if (keyInput.up) dir.y -= 1;
    if (keyInput.down) dir.y += 1;

    if (keyInput.right) dir.x += 1;
    if (keyInput.left) dir.x -= 1;

    dir.normalize();
    dir.mul(speedDt);
    this.body.applyForceToCenter(dir, true);

    const knockbackImpulse = new planck.Vec2(this.knockbackSpeedX, this.knockbackSpeedY);
    this.body.applyLinearImpulse(knockbackImpulse, this.body.getWorldCenter(), true);
    this.knockbackSpeedX = 0;
    this.knockbackSpeedY = 0;
  }

  private updateFreeze(){
    if (this.freezeDuration <= 0) return;
    this.freezeDuration = Math.max(this.freezeDuration - 1, 0);
    if (this.freezeDuration <= 0) this.unfreeze();
  }

  private updateAbility(keyInput: InputKeys, state: AbilityState){
    if (keyInput.ability1){
      const used = this.abilityManager.activate(ABILITY_SLOT.Ability1, state);
      if (used) this.passiveManager.onAbilityUse(state, ABILITY_SLOT.Ability1);
    }
    if (keyInput.ability2){
      const used = this.abilityManager.activate(ABILITY_SLOT.Ability2, state);
      if (used) this.passiveManager.onAbilityUse(state, ABILITY_SLOT.Ability2);
    }

    if (keyInput.ability3){
      const used = this.abilityManager.activate(ABILITY_SLOT.Ability3, state);
      if (used) this.passiveManager.onAbilityUse(state, ABILITY_SLOT.Ability3);
    }

    this.abilityManager.update(state);
  }

  private updatePassive(state: AbilityState){
    this.passiveManager.update(state);
  }

  public updateInvis(side: TEAM_SIDE){
    if (side === this.side) return;
    if (this.invisible){
      this.sprite.visible = false;
    } else {
      this.sprite.visible = true;
    }
  }

  public updatePosHistory(){
    if (!this.abilityManager.hasAbility("revert")) return;

    const pos = this.getPosition();
    this.posHistory.push({x: pos.x, y: pos.y});
    if (this.posHistory.length > REWIND_FRAME_SIZE){
      this.posHistory.shift();
    }

  }

  public updateBurnDamage(state: PassiveState){
    if (this.burnDamage <= 0) return;

    this.burnTick--;
    if (this.burnTick > 0) return;
    this.takeDamage(state, 1);
    this.burnDamage--;

    this.burnTick = BURN_TICK_COUNT;
  }

  public update(keyInput: InputKeys, mouseInput: InputMouse, game: Game, dt: number){
    const state: AbilityState = {
      game: game,
      playerId: this.id,
    };

    this.updateFreeze();
    if (this.sleep === SLEEP_TYPE.Time || this.sleep === SLEEP_TYPE.Ice) return;

    this.updateMove(dt, keyInput);
    this.updatePosHistory();
    this.updateAbility(keyInput, state);
    this.updatePassive(state);
    this.updateIncvincible();
    this.updateBurnDamage(state);
    this.updateAngle(mouseInput);
    this.updateHeld();
    this.throwBall(keyInput, state);
    this.dropBall(keyInput, state);
    this.catchBall(keyInput, state, game.getBalls());
  }

  public updateRender() {
    const pos = this.body.getPosition();

    this.container.x = pos.x * PIXELS_PER_UNIT;
    this.container.y = pos.y * PIXELS_PER_UNIT;
  }

  public destory(physics: Physics): void {
    physics.getWorld().destroyBody(this.body);
    this.container.destroy();
  }

}

