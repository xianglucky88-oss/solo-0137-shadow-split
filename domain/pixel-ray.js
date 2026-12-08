import { unit } from './vector.js';

export function pixelRay(camera, x, y, size) {
  return { from: camera.eye, dir: unit(camera.direction((x + 0.5) * 2 / size - 1, 1 - (y + 0.5) * 2 / size)) };
}
