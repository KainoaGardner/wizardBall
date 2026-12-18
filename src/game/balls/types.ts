import {  TEAM_SIDE } from '../../utils/global.ts';

export enum BALL_TYPE {
  Normal,
  FireInfused,
  Fire,
  ExplosionInfused,
  Wall,
  Colossus,
  Bolt,
  Water,
}

export interface BallState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  alive: boolean;
  type: BALL_TYPE;
  state: BALL_STATE;
  side: TEAM_SIDE;
  color: number | null;
  size: number;
  extraSize: number;
  speed: number,
  extraSpeed: number;
  damage: number,
  extraDamage: number,
  invis: boolean,
  invisTime: number,
  heldById: number | null;
}

export interface BasicBallState {
  id: number,
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  type: BALL_TYPE;

  color: number | null;

  size: number;
  extraSize: number;

  damage: number;
  extraDamage: number;

  speed: number;
  extraSpeed: number;
}

export interface BallConstruct {
  x: number,
  y: number,
  state: BALL_STATE,
  side: TEAM_SIDE,
  color: number | null,
}

export interface BallTypeConstruct {
  size: number;
  color: number;
  speed: number;
  damage: number;
  airResist: number;
  type: BALL_TYPE;
}

export enum BALL_EFFECT {
  Burn,
  Explosion,
  FirePath,
  Frost,
  Freeze,
  Purify,
  Boulder,
  Cyclone,
  Tempest,
  Spectral,
  Illusion,
  Darkness,
};

export interface BallEffect {
  id: BALL_EFFECT;
  variables?: Record<string, number>;
}

export enum BALL_STATE {
  Neutral,
  Held,
  Thrown,
}

export const NORMAL_BALL_TYPE_CONST: BallTypeConstruct = {
  size: 40,
  speed: 40,
  airResist: 1.5,
  color: 0xFFFFFF,
  damage: 30,
  type: BALL_TYPE.Normal,
}
