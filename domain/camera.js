import { add, cross, scale, sub, unit } from './vector.js';

export function camera({ eye, aim, fov }) {
  const forward = unit(sub(aim, eye));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const spread = Math.tan(fov * Math.PI / 360);
  const direction = (u, v) => add(forward, add(scale(right, u * spread), scale(up, v * spread)));
  return { eye, forward, direction };
}
