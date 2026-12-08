import { add, scale } from './vector.js';
import { occluder } from './occluder.js';

export function reference(hit, light, boxes) {
  const from = add(hit.point, scale(hit.normal, 0.00001));
  return Number(!occluder({ from, dir: light.z }, boxes));
}
