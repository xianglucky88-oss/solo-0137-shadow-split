import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';
import { sample } from '../domain/sample.js';
import { evaluate } from '../domain/evaluate.js';
const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}${api}/allocation`;
async function submit(input, status = 200) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const data = await response.json();
  assert.equal(response.status, status, data.error);
  return data;
}
try {
  const scene = { ...sample(), atlas: 12, size: 72, probe: [35, 40] };
  const result = await submit({ scene, maxSamples: 30000 });
  assert.equal(result.status, 'allocated');
  assert.deepEqual(result.selected.radii, [0, 0, 1]);
  assert.ok(result.frontier.length >= 3 && result.frontier.every((item, index, all) => index === 0 || all[index-1].samples < item.samples && all[index-1].error > item.error));
  const probe = result.render.probe;
  assert.equal(probe.index, 2);
  assert.deepEqual(probe.lookup, evaluate({ ...scene, pcf: result.selected.radii[probe.index] }).probe.lookup);
  assert.deepEqual((await submit({ scene, maxSamples: result.selected.samples })).selected, result.selected);
  const lower = await submit({ scene, maxSamples: result.selected.samples - 1 });
  assert.deepEqual(lower.selected.radii, [0, 0, 0]);
  const empty = await submit({ scene, maxSamples: 0 });
  assert.equal(empty.status, 'over-budget');
  assert.equal(empty.render, null);
  await submit({ scene, maxSamples: -1 }, 422);
  console.log('非均匀逐级 PCF、实际采样边界及渲染探针对照通过');
} finally {
  server.close();
}
