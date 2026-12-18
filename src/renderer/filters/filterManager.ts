import type { Filter } from "pixi.js";
import { createTintFilter } from "./filters/tintFilter";

export class FilterManager {
  public createTint(id: string, color: number): Filter {
    return createTintFilter(color);
  }
}
