import { readRequest } from './body.js';
import { InputError } from './errors.js';
import { json, respond } from './response.js';
import { evaluate } from '../domain/evaluate.js';
import { sweepFilters } from '../domain/filter-sweep.js';
import { planCascades } from '../domain/cascade-plan.js';
import { sample } from '../domain/sample.js';
import { api } from '../runtime.js';

export async function route(request, response, assets) {
  const path = new URL(request.url, 'http://127.0.0.1').pathname;
  if (request.method === 'GET') {
    const asset = assets.get(path);
    if (asset) return respond(response, 200, asset.type, asset.buffer);
    if (path === `${api}/sample`) return json(response, 200, sample());
  }
  if (request.method === 'POST' && path === `${api}/evaluate`) {
    return json(response, 200, evaluate(await readRequest(request)));
  }
  if (request.method === 'POST' && path === `${api}/sweep`) {
    return json(response, 200, sweepFilters(await readRequest(request)));
  }
  if (request.method === 'POST' && path === `${api}/allocation`) {
    return json(response, 200, planCascades(await readRequest(request)));
  }
  throw new InputError('找不到该操作。', 404);
}
