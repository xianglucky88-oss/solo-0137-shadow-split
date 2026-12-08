import { requireInput } from '../server/errors.js';
import { config } from './config.js';
import { camera } from './camera.js';
import { lightSpace } from './light-space.js';
import { atlas } from './atlas.js';
import { raster } from './raster.js';
import { measureFilters } from './filter-sweep.js';
import { cascadeFrontier } from './cascade-frontier.js';

export function planCascades(input) {
  const scene = config(input?.scene);
  const { maxSamples } = input;
  requireInput(Number.isInteger(maxSamples) && maxSamples >= 0 && maxSamples <= scene.size ** 2 * 25, '总采样预算必须是画幅内可用的非负整数。');
  const view = camera(scene);
  const light = lightSpace(scene.sun);
  const layers = atlas(view, light, scene);
  const { variants, receiverCounts } = measureFilters(scene, view, light, layers);
  const receivers = receiverCounts.reduce((sum, count) => sum + count, 0);
  const frontier = receivers ? cascadeFrontier(variants, receiverCounts) : [];
  const selected = frontier.findLast(plan => plan.samples <= maxSamples) ?? null;
  const status = !receivers ? 'no-receivers' : !frontier.length ? 'uncovered' : selected ? 'allocated' : 'over-budget';
  const render = selected ? raster({ ...scene, layerRadii: selected.radii }, view, light, layers) : null;
  return { version: 1, status, maxSamples, receiverCounts, selected, frontier, render };
}
