import { dot } from './vector.js';

export function shade(hit, light, visibility) {
  const direct = Math.max(0, dot(hit.normal, light.z));
  return hit.color.map(color => color * (0.28 + 0.72 * direct * visibility));
}

export function encode(value) {
  const output = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.round(255 * Math.min(1, Math.max(0, output)));
}
