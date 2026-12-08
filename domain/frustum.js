import { add, scale } from './vector.js';

export function frustum(view, near, far) {
  const corners = [];
  for (const depth of [near, far]) {
    for (const u of [-1, 1]) for (const v of [-1, 1]) corners.push(add(view.eye, scale(view.direction(u, v), depth)));
  }
  return corners;
}
