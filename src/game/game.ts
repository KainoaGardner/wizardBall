import { Application, Container, Ticker, Sprite, Texture } from 'pixi.js';
import planck from 'planck';

import { UI } from '../renderer/ui/ui.ts';

import { Network } from "../server/network.ts";
import { Physics } from '../utils/physics.ts';

import { resizeWorld } from '../renderer/world.ts';
import { Input } from '../input/input.ts';
import type { InputKeys, InputMouse } from '../input/input.ts';

import { Player, DEFAULT_HEALTH } from './player/player.ts';
import type { PlayerConstruct, PlayerAbilityConstruct, PlayerState, PlayerPassiveConstruct } from './player/player.ts';

import { Ball } from './balls/ball.ts';

import { BALL_TYPE, NORMAL_BALL_TYPE_CONST, BALL_STATE } from './balls/types.ts';
import type { BallConstruct, BallState,  } from './balls/types.ts';

import type { UIState } from '../renderer/ui/ui.ts';
import { HEALTH_BAR_PADDING, DIRECTION } from '../renderer/ui/healthbar.ts';
import type { HealthBarConstruct } from '../renderer/ui/healthbar.ts';

import { GAME_WIDTH, GAME_HEIGHT, PLAY_WIDTH, PLAY_HEIGHT, PIXELS_PER_UNIT, WALL_THICKNESS, MID_WALL_THICKNESS, TEAM_SIDE, STEP, PLAYER_ID, ROUND_POINTS } from '../utils/global.ts';
import { BallFactory } from './balls/ballFactory.ts';
import { BallCallbacks } from './balls/ballCallbacks.ts';

import { Explosion } from './abilities/wizards/explosion.ts';
import { WallBall } from './balls/wizards/earth.ts';

import { Area, type AreaState } from './areas/area.ts';

import { Ability } from './abilities/ability.ts';
import { ABILITY_SLOT } from './abilities/abilityManager.ts';

import { Points } from './points.ts';

import { armageddon, firestorm, supernova } from './abilities/wizards/fire.ts';
import { earthWall, earthquake, colossus } from './abilities/wizards/earth.ts';
import { blink, blitz, thunderbolt } from './abilities/wizards/lightning.ts';
import { galeForce, recall, windburst } from './abilities/wizards/wind.ts';
import { bloodlust, bloodTransfusion, vitalityDrain } from './abilities/wizards/blood.ts';
import { celestialRing, holyJudgment, reflection } from './abilities/wizards/light.ts';
import { flowState, permafrost, waterOrb } from './abilities/wizards/water.ts';
import { shadowCast, shadowStep, vanish } from './abilities/wizards/shadow.ts';
import { revert, rewind, timeStop } from './abilities/wizards/time.ts';
import { counter, evasion, redirect } from './abilities/wizards/parry.ts';

import { PASSIVE_SLOT } from './passives/passiveManager.ts';
import { Passive, type PassiveState } from './passives/passive.ts';

import { combustion, infernalPath, scorch } from './passives/wizards/fire.ts';
import { frost, frostbite, iceSkates } from './passives/wizards/water.ts';
import { overcharge, thorns, vitality } from './passives/wizards/parry.ts';
import { miracle, purification, restoration } from './passives/wizards/light.ts';
import { boulder, heavyweight, ironskin } from './passives/wizards/earth.ts';
import { flash, surge, voltage } from './passives/wizards/lightning.ts';
import { cyclone, gust, tempest } from './passives/wizards/wind.ts';
import { borrowedTime, chronomancy, paradox } from './passives/wizards/time.ts';
import { darkness, illusion, spectral } from './passives/wizards/shadow.ts';
import { bloodFrenzy } from './passives/wizards/blood.ts';
import { AreaFactory } from './areas/areaFactory.ts';


export interface GameStatePacket {
  type: "gameState"
  players: PlayerState[];
  balls: BallState[];
  areas: AreaState[];
  ui: UIState;
}

export interface GameState {
  players: PlayerState[];
  balls: BallState[];
  areas: AreaState[];
  ui: UIState;
}

export interface DeadReturn {
  roundOver: boolean;
  deadPlayers: Map<PLAYER_ID, boolean>;
}

export class Game {
  private app: Application

  private players: Player[] = [];
  private balls: Ball[] = [];
  private pendingBalls: Ball[] = [];
  private explosions: Explosion[] = [];
  private areas: Area[] = [];

  private ballFactory!: BallFactory;
  private ballCallbacks!: BallCallbacks;

  private areaFactory!: AreaFactory;
  private points: Points = new Points();
  private roundPoints = ROUND_POINTS;

  private worldContainer!: Container;
  private physics: Physics = new Physics();
  private input!: Input; 
  private remoteInputs = new Map<string, {
    inputKeys: InputKeys;
    inputMouse: InputMouse;
  }>();


  private hostSide: TEAM_SIDE = TEAM_SIDE.Left;
  private clientSide: TEAM_SIDE = TEAM_SIDE.Right;
  private network!: Network;

  private UI!: UI;

  private accumulator = 0;

  constructor(app: Application) {
    this.app = app;
    this.setup();
  }

  private setup(){
    this.createNetwork();
    this.createWorld();

    this.createBallCallbacks();
    this.createBallFactory();

    this.createAreaFactory();

    this.setupInput();
    this.createWalls();
    this.createPlayers();
    this.createBalls();
    this.setupPoints();
    this.createUI();
    this.handlePhysicsCollision();
  }

  public setupPoints(){
    this.points.reset();
  }

  public getApp(){
    return this.app;
  }

  public getPhysics(){
    return this.physics;
  }

  private createBallFactory(){
    this.ballFactory = new BallFactory(
      this.physics,
      this.app, 
      (con, angle, color) => this.ballCallbacks.spawnFireball(con, angle, color), 
      this.explosions,
      this.balls,
    );

    this.ballCallbacks.setBallFactory(this.ballFactory);
  }

  private createAreaFactory(){
    this.areaFactory = new AreaFactory(
      this.app, 
      this.getWorldContainer(), 
    );

    this.ballCallbacks.setBallFactory(this.ballFactory);
  }


  private createBallCallbacks(){
    this.ballCallbacks = new BallCallbacks(this.pendingBalls);
  }
  
  private resetRound(){
    for (const player of this.players){
      player.reset();
    }

    this.destoryBalls();
    this.createBalls();
  }

  private resetGame(state: PassiveState){
    this.destoryPlayers();
    this.destroyAreas(state);
    this.destoryBalls();

    this.createPlayers();
    this.createBalls();
    this.setupPoints();
  }

  private destroyAreas(state: PassiveState){
    for (const area of this.areas){
      area.destroy(state);
    }

    this.areas.length = 0;
  }

  private destoryPlayers(){
    for (const player of this.players){
      player.destory(this.physics);
    }

    this.players.length = 0;
  }

  private destoryBalls(){
    for (const ball of this.balls){
      ball.destory(this.physics)
    }

    this.balls.length = 0;
    this.pendingBalls.length = 0;
    this.explosions.length = 0;
  }

  private createUI(){
    const p1 = this.players.find(p => p.getId() === PLAYER_ID.P1)!;
    const p2 = this.players.find(p => p.getId() === PLAYER_ID.P2)!;

    const hb1Con: HealthBarConstruct = {
      x: -GAME_WIDTH / 2,
      y: -GAME_HEIGHT / 2,
      width: GAME_WIDTH / 2,
      height: (GAME_HEIGHT - PLAY_HEIGHT) / 2,
      color: p1.getColor(),
      padding: HEALTH_BAR_PADDING,
      dir: DIRECTION.Right,
    }

    const hb2Con: HealthBarConstruct = {
      x: 0,
      y: -GAME_HEIGHT / 2,
      width: GAME_WIDTH / 2,
      height: (GAME_HEIGHT - PLAY_HEIGHT) / 2,
      color: p2.getColor(),
      padding: HEALTH_BAR_PADDING,
      dir: DIRECTION.Left,
    }
  
    this.UI = new UI(hb1Con, hb2Con);
    this.worldContainer.addChild(this.UI.getContainer())
  }

  private setupInput(){
    this.input = new Input(this.app, this.worldContainer);
    window.addEventListener("contextmenu", (event) => {
        event.preventDefault();
    });

    this.app.canvas.addEventListener("dragstart", (event) => {
        event.preventDefault();
    });
  }

  private createWorld(){
    const domContainer = document.getElementById('app')!;
    domContainer.appendChild(this.app.canvas);
  
    this.worldContainer = new Container();
    this.worldContainer.sortableChildren = true;
    this.app.stage.addChild(this.worldContainer);
    resizeWorld(this.worldContainer);
  
    window.addEventListener('resize', () => {
      resizeWorld(this.worldContainer);
    })
  
    const bg = new Sprite(Texture.WHITE);
    bg.tint = 0xbdc3c7;
    bg.x = -GAME_WIDTH / 2;
    bg.y = -GAME_HEIGHT / 2;
    bg.width = GAME_WIDTH;
    bg.height = GAME_HEIGHT;
    bg.zIndex = -1;
    this.worldContainer.addChildAt(bg, 0);
  }

  private createNetwork(){
    this.network = new Network("ws://localhost:3000", "room1");
    this.network.onConnect = () => {
      console.log("Connected to peer!");
    }

    this.network.onInput = (packet) => {
      if (!this.network.getIsHost()) return;

      const player = this.players.find(p => p.getId() === PLAYER_ID.P2);
      if (!player) return;

      this.remoteInputs.set(String(player.getId()), {
        inputKeys: packet.inputKeys,
        inputMouse: packet.inputMouse,
      })
    }

    this.network.onGameState = (state) => {
      if (this.network.getIsHost()) return;
      this.applyGameState(state);
    }
  }

  private createWalls(){
    this.physics.createWallBody((-PLAY_WIDTH / 2) / PIXELS_PER_UNIT - WALL_THICKNESS / 2, 0, WALL_THICKNESS, PLAY_HEIGHT * 2 / PIXELS_PER_UNIT)
    this.physics.createWallBody((GAME_WIDTH / 2) / PIXELS_PER_UNIT + WALL_THICKNESS / 2, 0, WALL_THICKNESS, PLAY_HEIGHT * 2 / PIXELS_PER_UNIT)
    this.physics.createWallBody(0, 0, MID_WALL_THICKNESS, PLAY_HEIGHT / PIXELS_PER_UNIT, true)
    this.physics.createWallBody(0, (-PLAY_HEIGHT / 2) / PIXELS_PER_UNIT - WALL_THICKNESS / 2, PLAY_WIDTH * 2 / PIXELS_PER_UNIT, WALL_THICKNESS)
    this.physics.createWallBody(0, (PLAY_HEIGHT / 2) / PIXELS_PER_UNIT + WALL_THICKNESS / 2, PLAY_WIDTH * 2 / PIXELS_PER_UNIT, WALL_THICKNESS)
  }

  private createPlayers(){
    this.players.length = 0;

    const p1Con: PlayerConstruct = {
      id: PLAYER_ID.P1,
      x: -GAME_WIDTH / 3,
      y: 0,
      size: 50,
      speed: 3500,
      airResist: 8,
      color: 0x3498db,
      side: TEAM_SIDE.Left,
      health: DEFAULT_HEALTH,
    }

    const p1AbilityCon: PlayerAbilityConstruct = {
      slots: new Map([
        [ABILITY_SLOT.Ability1, new Ability(supernova)],
        [ABILITY_SLOT.Ability2, new Ability(thunderbolt)],
        [ABILITY_SLOT.Ability3, new Ability(shadowCast)],
      ]),
    };

    const p1PassiveCon: PlayerPassiveConstruct = {
      slots: new Map([
        // [PASSIVE_SLOT.Passive1, new Passive(frostbite)],
        [PASSIVE_SLOT.Passive2, new Passive(infernalPath)],
        // [PASSIVE_SLOT.Passive3, new Passive(illusion)],
      ]),
    };

    const p2AbilityCon: PlayerAbilityConstruct = {
      slots: new Map([
        [ABILITY_SLOT.Ability1, new Ability(supernova)],
        [ABILITY_SLOT.Ability2, new Ability(redirect)],
        [ABILITY_SLOT.Ability2, new Ability(evasion)],
      ]),
    };
  
    const p2PassiveCon: PlayerPassiveConstruct = {
      slots: new Map([
        // [PASSIVE_SLOT.Passive1, new Passive(voltage)],
        // [PASSIVE_SLOT.Passive2, new Passive(surge)],
        // [PASSIVE_SLOT.Passive3, new Passive(thorns)],
      ]),
    };

    const p2Con: PlayerConstruct = {
      id: PLAYER_ID.P2,
      x: GAME_WIDTH / 3,
      y: 0,
      size: 50,
      speed: 3500,
      airResist: 8,
      color: 0xe74c3c,
      side: TEAM_SIDE.Right,
      health: DEFAULT_HEALTH,
    }
  
    const p1 = new Player(p1Con, p1AbilityCon, p1PassiveCon, this.physics, this.app);
    this.worldContainer.addChild(p1.getContainer());
    this.players.push(p1);
  
    const p2 = new Player(p2Con, p2AbilityCon, p2PassiveCon, this.physics, this.app);
    this.worldContainer.addChild(p2.getContainer());
    this.players.push(p2);

    for (const player of this.players){
      const state: PassiveState = {
        game: this,
        playerId: player.getId(),
      };

      player.getPassiveManager().equip(state);
    }
  }

  private createBalls(){
    this.balls.length = 0;
    let ballCon: BallConstruct = {
      x: 0,
      y: 0,
      state: BALL_STATE.Neutral,
      side: TEAM_SIDE.Neither,
    }

    const ball1 = this.ballFactory.createBall(BALL_TYPE.Normal, ballCon, NORMAL_BALL_TYPE_CONST);

    ballCon.y = GAME_HEIGHT / 4;
    const ball2 = this.ballFactory.createBall(BALL_TYPE.Normal, ballCon, NORMAL_BALL_TYPE_CONST); 

    ballCon.y = -GAME_HEIGHT / 4;
    const ball3 = this.ballFactory.createBall(BALL_TYPE.Normal, ballCon, NORMAL_BALL_TYPE_CONST); 


    this.worldContainer.addChild(ball1.getContainer());
    this.worldContainer.addChild(ball2.getContainer());
    this.worldContainer.addChild(ball3.getContainer());

    this.balls.push(ball1)
    this.balls.push(ball2)
    this.balls.push(ball3)
  }

  private getGameState(): GameStatePacket{
    return {
      type: "gameState",

      players: this.players.map(player => {
        return player.getPlayerState();
      }),
      balls: this.balls.map(ball => {
        return ball.getBallState();
      }),

      areas: this.areas.map(area => {
        return area.getAreaState();
      }),

      ui: this.UI.getUIState(),
    }
  }

  public getPlayers(){
    return this.players;
  }

  public getBalls(){
    return this.balls;
  }

  public getAreas(){
    return this.areas;
  }

  public getPendingBalls(){
    return this.pendingBalls;
  }

  public getBallFactory(){
    return this.ballFactory;
  }

  public getAreaFactory(){
    return this.areaFactory;
  }

  public getWorldContainer(){
    return this.worldContainer;
  }

  public getExplosion(){
    return this.explosions;
  }

  public getInput(){
    return this.input;
  }

  private applyGameState(state: GameState){
    for (const playerState of state.players){
      const player = this.players.find(p => p.getId() === playerState.id);

      if (!player) continue;

      player.setPlayerState(playerState, this.balls);
    }

    const hostBallIds = new Set(state.balls.map(b => b.id));
    for (const ball of this.balls){
      if (!hostBallIds.has(ball.getId())){
        ball.kill();
      } 
    }

    for (const ballState of state.balls){
      let ball = this.balls.find(b => b.getId() === ballState.id);

      if (!ball){
        const ballCon: BallConstruct = {
          x: ballState.x,
          y: ballState.y,
          state: ballState.state,
          side: ballState.side,
        }
        ball = this.ballFactory.createBall(ballState.type, ballCon, NORMAL_BALL_TYPE_CONST);

        this.worldContainer.addChild(ball.getContainer());
        this.balls.push(ball)
      };

      ball.setBallState(ballState, this.players);
    }

    const hostAreaIds = new Set(state.areas.map(a => a.id));
    for (const area of this.areas){
      if (!hostAreaIds.has(area.getId())){
        area.kill();
      } 
    }

    for (const areaState of state.areas){
      let area = this.areas.find(a => a.getId() === areaState.id);

      if (!area){
        area = this.areaFactory.createArea(areaState.type, areaState.x, areaState.y);
        this.areas.push(area);
      };

      area.setAreaState(areaState);
    }


    this.UI.setUIState(state.ui);
  }

  private handlePhysicsCollision(){
    this.physics.getWorld().on("begin-contact", (contact) => {
      this.handleCollision(contact);
    });
  }

  private handleCollision(contact: planck.Contact){
    const bodyA = contact.getFixtureA().getBody();
    const bodyB = contact.getFixtureB().getBody();

    for (const player of this.players){
      const state: PassiveState = {
        game: this,
        playerId: 0,
      };

      if (bodyA === player.getBody()){
        player.handleCollision(bodyB, this.balls, state);
      }
      if (bodyB === player.getBody()){
        player.handleCollision(bodyA, this.balls, state);
      }
    }

    for (const ball of this.balls){
      const state: PassiveState = {
        game: this,
        playerId: 0,
      };

      if (bodyA === ball.getBody()){
        ball.handleCollision(bodyB, state);
      }
      if (bodyB === ball.getBody()){
        ball.handleCollision(bodyA, state);
      }
    }
  }

  private updateNewBalls(){
    for (const ball of this.pendingBalls) {
      this.balls.push(ball);
      this.worldContainer.addChild(ball.getContainer());
    }
    this.pendingBalls.length = 0;
  }

  private updateDeadBalls() {
    const deadBalls = this.balls.filter(b => !b.isAlive())

    for (const ball of deadBalls){
      ball.destory(this.physics)
    }

    this.balls = this.balls.filter(b => b.isAlive())
  }

  private updateDeadAreas(state: PassiveState){
    const deadAreas = this.areas.filter(a => !a.isAlive())

    for (const area of deadAreas){
      area.destroy(state)
    }

    this.areas = this.areas.filter(a => a.isAlive())
  }

  private updateExplosion(state: PassiveState){
    for (const explosion of this.explosions){
      explosion.explosion(state, this.players, this.balls); 
    }

    this.explosions.length = 0;
  }

  private updateAreas(state: PassiveState){
    for (const area of this.areas){
      area.update(state, this.players);
    }
  }

  public update(time: Ticker){
    const frameTime = Math.min(time.deltaMS / 1000, 0.25);
    this.accumulator += frameTime;
    const state: PassiveState = {
      game: this,
      playerId: 0,
    };

    while (this.accumulator >= STEP){
      if (this.network.getIsHost()){
        this.updateHost(state, STEP);
      } else{
        this.updateClient(STEP);
      }
      this.accumulator -= STEP;
    }

  }

  private updateUI(){
    const p1 = this.players.find(p => p.getId() === PLAYER_ID.P1);
    const p2 = this.players.find(p => p.getId() === PLAYER_ID.P2);
    const p1Health = p1 ? p1.getNormalHealth() : 1.0;
    const p2Health = p2 ? p2.getNormalHealth() : 1.0;
    this.UI.update(p1Health, p2Health);
  }

  private updateDeath(): DeadReturn {
    const result: DeadReturn = {
      roundOver: false,
      deadPlayers: new Map<PLAYER_ID, boolean>,
    }

    for (const player of this.players){
      result.deadPlayers.set(player.getId(), false);
      if (player.getNormalHealth() <= 0){
        result.deadPlayers.set(player.getId(), true);
        result.roundOver = true;
      }
    }

    return result;
  }

  private updatePoints(deathResult: DeadReturn){
    for (const [key, value] of deathResult.deadPlayers.entries()){
      if (!value){
        this.points.addPoint(key);
      }
    }

    if (this.points.getPoints(PLAYER_ID.P1) === this.roundPoints && 
        this.points.getPoints(PLAYER_ID.P2) === this.roundPoints){
      console.log("Draw");
    } else if (this.points.getPoints(PLAYER_ID.P1) === this.roundPoints){
      console.log("P1 Win");
    } else if (this.points.getPoints(PLAYER_ID.P2) === this.roundPoints){
      console.log("P2 Win");
    }
  }

  private updateHost(state: PassiveState, dt: number){
    for (const ball of this.balls){
      ball.update(dt);
      ball.updateInvis(this.hostSide);
    }

    for (const player of this.players){
      let input;
      if (player.getId() === PLAYER_ID.P1){
        input = {inputKeys: this.input.getLocalInput(), inputMouse: this.input.getMouseInput()}
      } else{
        input = this.remoteInputs.get(String(player.getId()));
      }
    
      if (!input) continue;
      player.update(input.inputKeys, input.inputMouse, this, dt)
      player.updateInvis(this.hostSide);
      if (input.inputKeys.reset) this.resetGame(state);
    }

    this.physics.update();
 
    this.updateExplosion(state);
    this.updateUI();
    const deathResult = this.updateDeath();
    if (deathResult.roundOver){
      this.resetRound();
      this.updatePoints(deathResult);
    }


    this.updateDeadBalls();
    this.updateAreas(state);
    this.updateDeadAreas(state);
    this.updateNewBalls();
    this.network.sendGameState(this.getGameState());
  }
  
  private updateClient(dt: number){
    this.network.sendInput({
      type: "input",
      inputKeys: this.input.getLocalInput(),
      inputMouse: this.input.getMouseInput(),
    })

    const state: PassiveState = {
      game: this,
      playerId: 0,
    };

    for (const ball of this.balls){
      ball.updateInvis(this.clientSide);
    }

    for (const player of this.players){
      player.updateInvis(this.clientSide);
    }

    this.updateDeadBalls();
    this.updateDeadAreas(state);
  }
  
  public render(){
    for (const player of this.players){
      player.updateRender();
    }

    for (const ball of this.balls){
      ball.updateRender();
    }

    this.UI.render();
  }
}
