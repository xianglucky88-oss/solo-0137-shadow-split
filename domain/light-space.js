import { add, cross, dot, scale, unit } from './vector.js';

export function lightSpace(sun) {
  const z = unit(sun);
  const x = unit(cross(Math.abs(z[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], z));
  const y = cross(z, x);
  return { z, project: point => [dot(x, point), dot(y, point), dot(z, point)], locate: (u, v, w) => add(add(scale(x, u), scale(y, v)), scale(z, w)) };
}
