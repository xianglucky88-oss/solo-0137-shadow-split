import { config } from './config.js';
import { camera } from './camera.js';
import { lightSpace } from './light-space.js';
import { atlas } from './atlas.js';
import { raster } from './raster.js';

export function evaluate(input) {
  const scene = config(input);
  const view = camera(scene);
  const light = lightSpace(scene.sun);
  const layers = atlas(view, light, scene);
  return { version: 1, size: scene.size, atlasSize: scene.atlas, pcf: scene.pcf, bias: scene.bias, ...raster(scene, view, light, layers) };
}
