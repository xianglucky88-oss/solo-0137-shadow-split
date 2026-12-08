import { requireInput } from '../server/errors.js';
import { config } from './config.js';
import { camera } from './camera.js';
import { lightSpace } from './light-space.js';
import { atlas } from './atlas.js';
import { visibilityQuery } from './pixel.js';
import { filter } from './filter.js';

function totals(layers) {
  return layers.map(() => ({ compared: 0, samples: 0, falseLit: 0, falseShadow: 0, error: 0 }));
}

export function measureFilters(scene, view, light, layers) {
  const variants = [0, 1, 2].map(radius => ({ radius, layers: totals(layers), probe: null }));
  const receiverCounts = layers.map(() => 0);
  for (let y = 0; y < scene.size; y++) {
    for (let x = 0; x < scene.size; x++) {
      const query = visibilityQuery(scene, view, light, layers, x, y);
      if (!query?.facing || query.index < 0) continue;
      receiverCounts[query.index]++;
      for (const variant of variants) {
        const lookup = filter(layers[query.index], query.point, variant.radius, scene.bias);
        const tally = variant.layers[query.index];
        tally.samples += lookup.count;
        if (lookup.visibility !== null) {
          tally.compared++;
          const difference = lookup.visibility - query.exact;
          tally.error += Math.abs(difference);
          if (difference >= 0.25) tally.falseLit++;
          if (difference <= -0.25) tally.falseShadow++;
        }
        if (scene.probe?.[0] === x && scene.probe[1] === y) {
          variant.probe = { x, y, cascade: query.index, exact: query.exact, ...lookup };
        }
      }
    }
  }
  return { variants, receiverCounts };
}

export function sweepFilters(input) {
  const scene = config(input?.scene);
  const { sampleBudget } = input;
  requireInput(Number.isInteger(sampleBudget) && sampleBudget >= 1 && sampleBudget <= 25, '每个接收像素的平均采样预算须为 1 至 25。');
  const view = camera(scene);
  const light = lightSpace(scene.sun);
  const layers = atlas(view, light, scene);
  const { variants, receiverCounts } = measureFilters(scene, view, light, layers);
  const receivers = receiverCounts.reduce((sum, count) => sum + count, 0);
  for (const variant of variants) {
    const sum = key => variant.layers.reduce((total, layer) => total + layer[key], 0);
    const covered = sum('compared');
    variant.covered = covered;
    variant.averageSamples = receivers ? sum('samples') / receivers : null;
    // Missing atlas coverage falls back to lit in the renderer. Keep it out of ranked choices.
    variant.meanError = covered ? sum('error') / covered : null;
    variant.eligible = receivers > 0 && covered === receivers && variant.averageSamples <= sampleBudget;
  }
  const ranked = variants.filter(v => v.eligible).sort((a, b) => a.meanError - b.meanError || a.averageSamples - b.averageSamples || a.radius - b.radius);
  return { version: 1, receivers, sampleBudget, selected: ranked[0]?.radius ?? null, variants };
}
