import { frustum } from './frustum.js';
import { cascade } from './cascade.js';
import { depthMap } from './depth-map.js';

export function atlas(view, light, scene) {
  return scene.cuts.slice(1).map((far, i) => {
    const near = scene.cuts[i];
    const grid = cascade(frustum(view, near, far).map(light.project), scene.atlas, scene.snap);
    return { ...grid, near, far, layer: depthMap(grid, light, scene.boxes) };
  });
}
