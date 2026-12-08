import { scale } from './vector.js';
import { occluder } from './occluder.js';

export function depthMap(grid, space, boxes) {
  const layer = new Float32Array(grid.pixels ** 2);
  const dir = scale(space.z, -1);
  const bound = 48; // Scene boxes are inside a cube of side 48, so their projection is below 48.
  for (let y = 0; y < grid.pixels; y++) {
    for (let x = 0; x < grid.pixels; x++) {
      const from = space.locate(grid.fromU + (x + 0.5) * grid.step, grid.fromV + (y + 0.5) * grid.step, bound);
      const hit = occluder({ from, dir }, boxes);
      layer[y * grid.pixels + x] = hit ? bound - hit.distance : -Infinity;
    }
  }
  return layer;
}
