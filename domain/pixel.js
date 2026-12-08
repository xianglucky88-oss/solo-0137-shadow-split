import { dot, sub } from './vector.js';
import { pixelRay } from './pixel-ray.js';
import { receiver } from './receiver.js';
import { filter } from './filter.js';
import { reference } from './reference.js';
import { shade, encode } from './shade.js';

export function visibilityQuery(scene, view, light, atlas, x, y) {
  const hit = receiver(pixelRay(view, x, y, scene.size), scene.boxes);
  if (!hit) return null;
  const depth = dot(sub(hit.point, view.eye), view.forward);
  const index = atlas.findIndex((grid, i) => depth >= grid.near && (depth < grid.far || i === atlas.length - 1 && depth === grid.far));
  const exact = reference(hit, light, scene.boxes);
  return { hit, depth, index, exact, facing: dot(hit.normal, light.z) > 0,
    point: index >= 0 ? light.project(hit.point) : null };
}

export function pixel(scene, view, light, atlas, x, y) {
  const query = visibilityQuery(scene, view, light, atlas, x, y);
  if (!query) return { rgb: [34, 48, 60], exact: [34, 48, 60], index: -1, subject: null };
  const { hit, depth, index, exact, facing, point } = query;
  const lookup = point ? filter(atlas[index], point, scene.layerRadii?.[index] ?? scene.pcf, scene.bias) : null;
  const visible = lookup?.visibility;
  return { rgb: shade(hit, light, visible ?? 1).map(encode), exact: shade(hit, light, exact).map(encode), index, subject: hit.id,
    point: hit.point, depth, lookup, reference: exact, disagreement: facing && visible != null ? Math.abs(visible - exact) : null };
}
