import { PLAYER_ID } from "../utils/global";

export class Points {
  private pointsP1: number = 0;
  private pointsP2: number = 0;

  constructor() {

  }

  public reset(){
    this.pointsP1 = 0;
    this.pointsP2 = 0;
  }

  public getPoints(player: PLAYER_ID){
    switch (player){
      case PLAYER_ID.P1:
        return this.pointsP1;
      case PLAYER_ID.P2:
        return this.pointsP2;
      default:
        return -1;
    }
  }

  public setPoints(player: PLAYER_ID, points: number){
    switch (player){
      case PLAYER_ID.P1:
        this.pointsP1 = points;
        break;
      case PLAYER_ID.P2:
        this.pointsP2 = points;
        break;
      default:
    }
  }

  public addPoint(player: PLAYER_ID){
    switch (player){
      case PLAYER_ID.P1:
        this.pointsP1++;
        return this.pointsP1;
      case PLAYER_ID.P2:
        this.pointsP2++;
        return this.pointsP2;
      default:
        return -1;
    }
  }
}

