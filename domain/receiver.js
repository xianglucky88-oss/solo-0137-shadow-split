import { add, scale } from './vector.js';
import { occluder } from './occluder.js';

export function receiver(ray, boxes) {
  const box = occluder(ray, boxes);
  const floor = ray.dir[1] < -1e-8 ? -ray.from[1] / ray.dir[1] : Infinity;
  const hit = box && box.distance < floor ? box : Number.isFinite(floor) ? { distance: floor, id: 'ground', normal: [0, 1, 0], color: null } : null;
  if (!hit) return null;
  const point = add(ray.from, scale(ray.dir, hit.distance));
  const grid = (Math.floor(point[0]) + Math.floor(point[2])) % 2 === 0;
  return { ...hit, point, color: hit.color ?? (grid ? [0.48, 0.49, 0.41] : [0.39, 0.41, 0.35]) };
}
