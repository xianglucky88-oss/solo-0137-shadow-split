import { boxHit } from './box-hit.js';

export function occluder(ray, boxes) {
  let best = null;
  for (const box of boxes) {
    const hit = boxHit(ray, box);
    if (hit && (best === null || hit.distance < best.distance)) best = { ...hit, id: box.id, color: box.color };
  }
  return best;
}
