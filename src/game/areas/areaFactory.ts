import { Application, Container } from 'pixi.js';
import { Area, AREA_TYPE } from './area.ts';
import { FireArea, PATH_COLOR, PATH_LIFETIME, PATH_PER_TICK_DAMAGE, PATH_SIZE } from './fire.ts';
import { FROSTBITE_COLOR, FROSTBITE_LIFETIME, FROSTBITE_PER_TICK_DAMAGE, FROSTBITE_SIZE, IceArea } from './ice.ts';

export class AreaFactory {
  private app: Application;
  private worldContainer: Container;
  private areaId: number = 0;

  constructor(app: Application, worldContainer: Container){
    this.app = app;
    this.worldContainer = worldContainer;
  }

  public createArea(type: AREA_TYPE, x: number, y: number){
    let result: Area | null;

    switch (type) {
      case AREA_TYPE.Fire:
        result = new FireArea(this.areaId, AREA_TYPE.Fire, x, y, PATH_SIZE, PATH_COLOR, PATH_LIFETIME, PATH_PER_TICK_DAMAGE, this.worldContainer, this.app);
        break;
      default:
        result = new IceArea(this.areaId, AREA_TYPE.Ice, x, y, FROSTBITE_SIZE, FROSTBITE_COLOR, FROSTBITE_LIFETIME, FROSTBITE_PER_TICK_DAMAGE, this.worldContainer, this.app);
        break;
    }

    this.areaId++;
    return result;
  }
}
