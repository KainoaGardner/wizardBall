import { Application, Container } from 'pixi.js';
import { Area, AREA_TYPE } from './area.ts';
import { FireArea, PATH_LIFETIME, PATH_PER_TICK_DAMAGE, PATH_SIZE } from './fire.ts';
import { FROSTBITE_LIFETIME, FROSTBITE_SIZE, IceArea } from './ice.ts';

export class AreaFactory {
  private areaId: number = 0;

  constructor(){}

  public createArea(type: AREA_TYPE, x: number, y: number){
    let result: Area | null;

    switch (type) {
      case AREA_TYPE.Fire:
        result = new FireArea(this.areaId, AREA_TYPE.Fire, x, y, PATH_SIZE, PATH_LIFETIME, PATH_PER_TICK_DAMAGE);
        break;
      default:
        result = new IceArea(this.areaId, AREA_TYPE.Ice, x, y, FROSTBITE_SIZE, FROSTBITE_LIFETIME);
        break;
    }

    this.areaId++;
    return result;
  }
}
