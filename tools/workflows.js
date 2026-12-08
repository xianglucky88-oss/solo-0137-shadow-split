import assert from 'node:assert/strict';
import { evaluate } from '../domain/evaluate.js';
import { sample } from '../domain/sample.js';
const input = sample();
const report = evaluate(input);

const checks = {
  cascades() {
    assert.deepEqual(report.stats.map(layer => [layer.near, layer.far]), [[1, 7], [7, 10], [10, 26]]);
    assert.ok(report.stats.every(layer => layer.pixels && layer.occludingTexels));
  },
  rasters() {
    assert.equal(Buffer.from(report.mapped, 'base64').length, input.size ** 2 * 3);
    assert.equal(Buffer.from(report.exact, 'base64').length, input.size ** 2 * 3);
    assert.equal(Buffer.from(report.levels, 'base64').length, input.size ** 2);
  },
  pcf() {
    const hard = evaluate({ ...input, pcf: 0 });
    assert.equal(hard.probe.lookup.count, 1); assert.equal(report.probe.lookup.count, 9);
    assert.notEqual(hard.mapped, report.mapped);
  },
  reference() {
    const soft = evaluate({ ...input, pcf: 2, bias: 0.2 });
    assert.equal(soft.exact, report.exact); assert.notEqual(soft.mapped, report.mapped);
  },
  bias() {
    const biased = evaluate({ ...input, bias: 1.5 });
    assert.ok(biased.probe.lookup.visibility >= report.probe.lookup.visibility);
    assert.notEqual(biased.mapped, report.mapped);
  },
  probe() {
    const probe = report.probe;
    assert.deepEqual([probe.x, probe.y], input.probe);
    assert.equal(probe.subject, 'ground'); assert.equal(probe.index, 2); assert.equal(probe.reference, 1);
  },
  mismatch() {
    assert.notEqual(report.exact, report.mapped);
    assert.ok(report.stats.some(layer => layer.disagreements > 0 && layer.disagreements < layer.compared));
  },
  scene_bounds() {
    assert.throws(() => evaluate({ ...input, boxes: [] }), /1 至 24/);
    const reduced = evaluate({ ...input, boxes: [input.boxes[0]] });
    assert.notEqual(reduced.exact, report.exact);
  },
  spacing() {
    const fine = evaluate({ ...input, atlas: 84 });
    assert.ok(fine.stats.every((layer, i) => layer.texel < report.stats[i].texel));
  },
  invalid_input() {
    assert.throws(() => evaluate({ ...input, cuts: [1, 10, 7, 26] }), /分级/);
    assert.throws(() => evaluate({ ...input, probe: [input.size, 0] }), /探针/);
  },
};

const requested = process.argv[2];
if (requested) assert.ok(Object.hasOwn(checks, requested), `未知工作流 ${requested}`);
for (const [name, check] of Object.entries(checks)) {
  if (!requested || requested === name) {
    check();
    console.log(`通过 ${name}`);
  }
}
