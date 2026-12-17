import planck from 'planck';
import { Application, Container, Sprite, Texture } from 'pixi.js';

import { Physics } from '../../utils/physics.ts';

import { createCircleTexture } from '../../renderer/texture.ts';
import { FREEZE_TYPE, PIXELS_PER_UNIT, SLEEP_TYPE, TEAM_SIDE } from '../../utils/global.ts';
import { COLLISION_GROUPS } from '../../utils/physics.ts';

import { BALL_TYPE, BALL_STATE } from './types.ts';
import type { BallConstruct, BallState, BallTypeConstruct, BasicBallState, BALL_EFFECT, BallEffect } from './types.ts';

import { Explosion } from '../abilities/wizards/explosion.ts';
import { Player } from '../player/player.ts';
import type { PassiveState } from '../passives/passive.ts';

const BALL_RESET_SPEED = 5; 
const BALL_THROW_SPEED = 100.0;

const PICKUP_COOLDOWN = 15;

export class Ball {
  private id: number;
  private container: Container;
  private sprite: Sprite;
  private body: planck.Body;

  private type: BALL_TYPE;
  private size: number;
  private extraSize: number = 0;

  private defaultColor: number;
  private color: number;

  private state: BALL_STATE;
  protected side: TEAM_SIDE;

  private heldBy: Player | null = null;
  private lastHeld: Player | null = null;

  private damage: number;
  private extraDamage: number = 0;

  // private burnDamage: number = 0;
  // private collisionExplode: boolean = false;

  private speed: number;
  private extraSpeed: number = 0;

  private freezeDuration: number = 0;
  private frozen: FREEZE_TYPE = FREEZE_TYPE.Unfrozen;
  private frozenVX: number = 0;
  private frozenVY: number = 0;

  private invisible: boolean = false;
  private invisibleCount: number = 0;

  private airResist: number;
  private knockbackSpeedX: number = 0;
  private knockbackSpeedY: number = 0;

  protected resetX: number;
  protected resetY: number;
  private resetSize: number;
  private resetDamage: number;

  private pickupCooldown: number = 0;

  private sleep: SLEEP_TYPE = SLEEP_TYPE.Awake;
  private alive: boolean = true;

  private parried: boolean = false;
  private parryDamage: number = 0;

  protected justGrabbed: boolean = false;
  protected justHit: boolean = false;

  private aliveTime: number = 0;

  private effects: Map<BALL_EFFECT, Record<string, number>> = new Map();

  constructor(
    id: number,
    ball: BallConstruct,
    ballTypeConst: BallTypeConstruct,
    physics: Physics, 
    app: Application,
  ) {

    this.id = id;
    this.type = ballTypeConst.type;
    this.size = ballTypeConst.size;
    this.color = ballTypeConst.color;
    this.defaultColor = ballTypeConst.color;
    this.state = ball.state;
    this.side = ball.side;
    this.speed = ballTypeConst.speed;

    this.damage = ballTypeConst.damage;

    this.container = new Container();
    this.container.x = ball.x;
    this.container.y = ball.y;
    this.container.zIndex = 1;

    const circleTex = createCircleTexture(app, ballTypeConst.size, ballTypeConst.color);
    this.sprite = new Sprite(circleTex);
    this.sprite.anchor.set(0.5);
    this.container.addChild(this.sprite);

    this.body = physics.createBallBody(ball.x, ball.y, ballTypeConst.size);
    this.airResist = ballTypeConst.airResist;

    this.body.setLinearDamping(ballTypeConst.airResist);

    this.resetX = ball.x / PIXELS_PER_UNIT;
    this.resetY = ball.y / PIXELS_PER_UNIT;
    this.resetSize = ballTypeConst.size;
    this.resetDamage = ballTypeConst.damage;
  }

  public reset(){
    this.setPosition(this.resetX, this.resetY);
    this.setVelocity(0, 0);
    this.size = this.resetSize;
    this.damage = this.resetDamage;
    this.resetBall(); 
  }

  public getId(){
    return this.id;
  }

  public getBasicBallState(): BasicBallState {
    const pos = this.getPosition();
    return {
      id: this.id,
      x: pos.x,
      y: pos.y,
      angle: 0,
      vx: 0,
      vy: 0,
      type: this.type,
      size: this.size,
      extraSize: this.extraSize,
      damage: this.damage,
      extraDamage: this.extraDamage,
      speed: this.speed,
      extraSpeed: this.extraSpeed,
    }
  }

  public isAlive(){
    return this.alive;
  }

  public getAliveTime(){
    return this.aliveTime;
  }

  public kill(){
    this.alive = false;
    if (this.heldBy){
      this.heldBy.setHolding(null);
    }
    this.heldBy = null;
    this.lastHeld = null;
  }

  public getContainer(): Container {
    return this.container;
  }

  public getState(){
    return this.state;
  }

  public getSide(){
    return this.side;
  }

  public getLastHeld(){
    return this.lastHeld;
  }

  public setSide(side: TEAM_SIDE){
    this.side = side;
  }

  public getSpeed(){
    return this.speed + this.extraSpeed;
  }

  public setExtraSpeed(extraSpeed: number){
    this.extraSpeed = extraSpeed;
  }

  public setSpeed(speed: number){
    this.speed = speed;
  }

  public setEffect(id: BALL_EFFECT, variables: Record<string, number> = {}){
    this.effects.set(id, variables);
  }

  public hasEffect(id: BALL_EFFECT){
    return this.effects.has(id);
  }

  public removeEffect(id: BALL_EFFECT){
    this.effects.delete(id);
  }

  public getBody(){
    return this.body; 
  }

  public getSize(){
    return this.size + this.extraSize; 
  }

  public getType(){
    return this.type;
  }

  public getInvis(){
    return this.invisible;
  }

  public setInvis(invis: boolean){
    this.invisible = invis; 
  }

  public setInvisTime(invis: number){
    this.invisibleCount = invis; 
  }


  public getBaseSize(){
    return this.resetSize;
  }

  public setSize(size: number){
    this.size = size;

    const newSize = this.getSize();
    this.updateSize(newSize);
  }

  public setExtraSize(extraSize: number){
    this.extraSize = extraSize;

    const newSize = this.getSize();
    this.updateSize(newSize);
  }

  private updateSize(newSize: number){
    const diaSize = newSize * 2;
    this.sprite.scale.set(diaSize / this.sprite.texture.width);

    this.setPhysicsSize(newSize);
  }

  public setPhysicsSize(size: number){
    const fixture = this.body.getFixtureList();
    if (!fixture) return;

    this.body.destroyFixture(fixture);

    this.body.createFixture({
        shape: new planck.Circle(size / PIXELS_PER_UNIT),
        filterCategoryBits: COLLISION_GROUPS.Ball,
        filterMaskBits:
            COLLISION_GROUPS.Player |
            COLLISION_GROUPS.Wall |
            COLLISION_GROUPS.Ball,
        density: 1,
        friction: 0,
    });
  }

  public getDamage(){
    return this.damage + this.extraDamage; 
  }

  public getBaseDamage(){
    return this.damage; 
  }

  public getExtraDamage(){
    return this.extraDamage; 
  }

  public setDamage(damage: number){
    this.damage = damage;
  }

  public setExtraDamage(damage: number){
    this.extraDamage = damage; 
  }

  public getPosition(){
    return this.body.getPosition()
  }

  public setJustHit(){
    this.justHit = true;
  }

  public setState(state: BALL_STATE){
    this.state = state;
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

  private setFrozenVelocity(x: number, y: number){
    this.frozenVX = x;
    this.frozenVY = y;
  }

  private getFrozenVelocity(){
    return {vx: this.frozenVX, vy: this.frozenVY};
  }

  public setSleep(sleep: SLEEP_TYPE){
    this.sleep = sleep;
  }

  public getSleep(){
    return this.sleep
  }

  public getBallType(){
    return this.type;
  }

  public getBallState(): BallState {
    const pos = this.body.getPosition();
    const vel = this.body.getLinearVelocity();
    const heldById = this.heldBy ? this.heldBy.getId() : null;

    return {
      id: this.id,
      x: pos.x,
      y: pos.y,
      vx: vel.x,
      vy: vel.y,
      color: this.color,
      type: this.type,
      alive: this.alive,
      state: this.state,
      side: this.side,
      speed: this.speed,
      size: this.size,
      invis: this.invisible,
      invisTime: this.invisibleCount,
      heldById: heldById,
      damage: this.damage,
      extraDamage: this.extraDamage,
      extraSize: this.extraSize,
      extraSpeed: this.extraSpeed,
    };
  }

  public setKnockbackSpeed(vx: number, vy: number){
    this.knockbackSpeedX = vx;
    this.knockbackSpeedY = vy;
  }

  public setBallState(ballState: BallState, players: Player[]){
    this.setPosition(ballState.x, ballState.y);
    this.setVelocity(ballState.vx, ballState.vy);
    this.setColor(ballState.color);
    this.alive = ballState.alive;
    this.state = ballState.state;
    this.side = ballState.side;

    this.speed = ballState.speed;
    this.extraSpeed = ballState.extraSpeed;

    this.size = ballState.size;
    this.setExtraSize(ballState.extraSize);

    this.invisible = ballState.invis;
    this.invisibleCount = ballState.invisTime;

    this.damage = ballState.damage;
    this.extraDamage = ballState.extraDamage;
  
    const heldBy = players.find(player => player.getId() === ballState.heldById);
    if (!heldBy) this.heldBy = null;
    else this.heldBy = heldBy;

  }

  public setPosition(x: number, y: number){
    this.body.setPosition(new planck.Vec2(x, y));
  }

  public setVelocity(vx: number, vy: number){
    this.body.setLinearVelocity(new planck.Vec2(vx, vy));
  }

  public getColor(){
    return this.color;
  }

  private setColor(color: number){
    this.color = color;
    this.sprite.tint = this.color;
  }

  public applyPickupcooldown(){
    this.pickupCooldown = PICKUP_COOLDOWN;
  }

  public canPickup(){
    return this.pickupCooldown <= 0;
  }

  public explode(explosions: Explosion[], size: number, force: number){
    const pos = this.body.getPosition();
    const explosion = new Explosion(pos.x, pos.y, (this.size + size) / 5, force);
    explosions.push(explosion);
    if (this.heldBy){
      this.heldBy.setHolding(null);
    }

    this.kill();
  }

  public pickup(player: Player, side: TEAM_SIDE, color: number){
    this.side = side;
    this.state = BALL_STATE.Held;
    this.setColor(color);
    this.applyPickupcooldown();
    this.heldBy = player;
    this.lastHeld = player;
    this.justGrabbed = true;
  }
  
  private updatePickup(){
    if (this.pickupCooldown <= 0) return;
    this.pickupCooldown = Math.max(this.pickupCooldown - 1, 0);
  }

  private updateJust(){
    if (this.justGrabbed) this.justGrabbed = false;
    if (this.justHit) this.justHit = false;
  }

  private updateFreeze(){
    if (this.freezeDuration <= 0) return;
    this.freezeDuration = Math.max(this.freezeDuration - 1, 0);
    if (this.freezeDuration <= 0) this.unfreeze();
  }

  public updateInvis(side: TEAM_SIDE){
    if (this.invisibleCount <= 0 && (this.state !== BALL_STATE.Held || !this.heldBy)) {
      this.sprite.visible = true;
      this.invisible = false;
      return; 
    }

    if (this.invisibleCount > 0)
      this.invisibleCount--;

    if (side === this.side) return;
    if (this.invisible || this.invisibleCount > 0){
      this.sprite.visible = false;
    } else {
      this.sprite.visible = true;
    }
  }

  public updateParry(){
    if (!this.parried) return;

    if (this.state !== BALL_STATE.Thrown){
      this.parried = false;
    }
  }

  public update(dt: number){
    this.updateFreeze();

    if (this.sleep === SLEEP_TYPE.Ice) return;

    this.updateJust();
    this.updatePickup();
    this.updateParry();

    if (this.sleep === SLEEP_TYPE.Time) return;

    const speed = this.body.getLinearVelocity().length();

    this.aliveTime++;

    const knockbackImpulse = new planck.Vec2(this.knockbackSpeedX, this.knockbackSpeedY);
    this.body.applyLinearImpulse(knockbackImpulse, this.body.getWorldCenter(), true);
    this.knockbackSpeedX = 0;
    this.knockbackSpeedY = 0;

    if (this.state === BALL_STATE.Thrown && speed < BALL_RESET_SPEED){
      this.resetBall();
    }
  }

  public resetBall(){
    this.side = TEAM_SIDE.Neither;
    this.state = BALL_STATE.Neutral;
    this.setColor(this.defaultColor);
    this.applyPickupcooldown();
    this.heldBy = null;
    this.lastHeld = null;
    this.extraDamage = 0;
    this.extraSpeed = 0;
    this.extraSize = 0;
    this.updateSize(this.getSize());
  }

  public updateRender() {
    const pos = this.body.getPosition();

    this.container.x = pos.x * PIXELS_PER_UNIT;
    this.container.y = pos.y * PIXELS_PER_UNIT;
    
  }

  public handleCollision(otherBody: planck.Body, state: PassiveState){
    if (!this.lastHeld) return;

    state.playerId = this.lastHeld.getId();
    const player = state.game.getPlayers().find(p => p.getId() === state.playerId);
    if (!player) return;
    const passiveManager = player.getPassiveManager();

    passiveManager.onCollision(state, this, otherBody);
  }
  
  public drop(){
    this.heldBy = null;
  }

  public throw(angle: number, color: number){
    this.setState(BALL_STATE.Thrown);
    this.setColor(color);
    this.heldBy = null;

    const direction = new planck.Vec2(Math.cos(angle), Math.sin(angle));
    direction.normalize();

    this.body.setLinearVelocity(direction.mul(this.getSpeed()));

    this.setFrozenVelocity(direction.x, direction.y);
  }

  public parry(speed: number, angle: number, color: number, extraDamage: number){
    this.setState(BALL_STATE.Thrown);
    this.setColor(color);
    this.heldBy = null;
    this.parried = true;
    this.extraDamage += extraDamage;

    const direction = new planck.Vec2(Math.cos(angle), Math.sin(angle));
    direction.normalize();

    this.body.setLinearVelocity(direction.mul(speed));
  }

  public destory(physics: Physics): void {
    physics.getWorld().destroyBody(this.body);
    this.container.destroy();
  }
}

export { BALL_THROW_SPEED, BALL_RESET_SPEED }
