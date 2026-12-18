import { ColorMatrixFilter } from "pixi.js";

export function createTintFilter(color: number): ColorMatrixFilter{
  const filter = new ColorMatrixFilter();
  filter.tint(color);

  return filter;
}

export function updateTintFilter(filter: ColorMatrixFilter, color: number){
  filter.reset();
  filter.tint(color);
}
