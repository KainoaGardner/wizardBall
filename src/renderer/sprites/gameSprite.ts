import { AnimatedSprite, Filter, Rectangle, Sprite, Texture } from "pixi.js";
import type { AnimationConfig, SpriteConfig } from "./spriteConfig";

export class GameSprite {
  private config: SpriteConfig;
  private currAnimation!: string;
  private sprite!: Sprite | AnimatedSprite;

  private filters: Map<string, Filter> = new Map<string, Filter>();

  private width: number;
  private height: number;

  constructor(config: SpriteConfig, width: number, height: number){
    this.config = config;
    this.width = width;
    this.height = height;
    this.playAnimation(config.initialAnimation);
  }

  public playAnimation(name: string): void {
    const animation = this.config.animations[name];

    if (!animation){
      throw new Error(`Animation ${name} does not exist`);
    }

    this.sprite?.destroy({
      texture: false,
      textureSource: false,
    })

    this.currAnimation = name;

    if (animation.animated){
      const frames = this.getFrames(animation);
      const animatedSprite = new AnimatedSprite(frames);

      animatedSprite.animationSpeed = this.config.animationSpeed;
      animatedSprite.loop = animation.loop;

      if (!animation.loop){
        animatedSprite.onComplete = () => {
          this.playAnimation(this.config.initialAnimation);
        }
      }

      this.sprite = animatedSprite;
      animatedSprite.play();

    } else {
      this.sprite = new Sprite(animation.texture);
    }
    
    this.updateFilters();

    this.sprite.width = this.width;
    this.sprite.height = this.height;
    this.sprite.anchor.set(0.5);
  }

  private getFrames(animation: AnimationConfig): Texture[] {
    const { texture, frameWidth, frameHeight } = animation;

    if (!frameWidth || !frameHeight){
      throw new Error("Missing frame dimentions")
    }

    const cols = Math.floor(texture.width / frameWidth);
    const rows = Math.floor(texture.height / frameHeight);

    const frames: Texture[] = [];

    for (let y = 0; y < rows; y++){
      for (let x = 0; x < cols; x++){
        frames.push(new Texture({
          source: texture.source,
          frame: new Rectangle(x * frameWidth, y * frameHeight, frameWidth, frameHeight),
        }))
      }
    }

    return frames;
  }

  public stop(): void {
    if (this.sprite instanceof AnimatedSprite){
      this.sprite.gotoAndStop(0);
    }
  }

  public pause(): void {
    if (this.sprite instanceof AnimatedSprite){
      this.sprite.stop();
    }
  }

  public resume(): void {
    if (this.sprite instanceof AnimatedSprite){
      this.sprite.play();
    }
  }

  public getSprite(): Sprite | AnimatedSprite {
    const sprite = this.sprite;

    if (!sprite){
      throw new Error("Missing sprite")
    }

    return sprite;
  }

  public getAnimation(): string {
    return this.currAnimation;
  }

  public isPlaying(){
    const animation = this.config.animations[this.currAnimation];

    if (!animation.animated) return false;
    return !animation.loop;
  }

  public setSize(width: number, height: number): void {
    this.width = width;
    this.height = height;

    this.sprite.width = width;
    this.sprite.height = height;
  }

  public addFilter(id: string, filter: Filter): void {
    if (this.filters.has(id)) return;

    this.filters.set(id, filter);
    this.updateFilters();
  } 

  public removeFilter(id: string): void {
    this.filters.delete(id);
    this.updateFilters();
  }

  private updateFilters(): void {
    this.sprite.filters = this.filters.size > 0 ? [...this.filters.values()] : null;
  }
}
