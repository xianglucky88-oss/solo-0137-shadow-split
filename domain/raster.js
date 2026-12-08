import { pixel } from './pixel.js';

export function raster(scene, view, light, layers) {
  const mapped = Buffer.alloc(scene.size ** 2 * 3), exact = Buffer.alloc(mapped.length), levels = Buffer.alloc(scene.size ** 2);
  const stats = layers.map(layer => ({ near: layer.near, far: layer.far, texel: layer.step, occludingTexels: layer.layer.filter(Number.isFinite).length, pixels: 0, compared: 0, disagreements: 0 }));
  let probe = null;
  for (let y = 0; y < scene.size; y++) {
    for (let x = 0; x < scene.size; x++) {
      const item = pixel(scene, view, light, layers, x, y);
      const offset = y * scene.size + x;
      mapped.set(item.rgb, offset * 3);
      exact.set(item.exact, offset * 3);
      levels[offset] = item.index + 1;
      if (item.index >= 0) {
        stats[item.index].pixels++;
        if (item.disagreement != null) {
          stats[item.index].compared++;
          stats[item.index].disagreements += Number(item.disagreement >= 0.25);
        }
      }
      if (scene.probe?.[0] === x && scene.probe[1] === y) probe = { x, y, ...item };
    }
  }
  return { mapped: mapped.toString('base64'), exact: exact.toString('base64'), levels: levels.toString('base64'), stats, probe };
}
