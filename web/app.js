import { get, rows } from './dom.js';
import { workspace } from './workspace.js';
import { experiment } from './experiment.js';
import { bindAllocation } from './cascade-plan-panel.js';

const renderer = workspace();
const table = get('experiment-rows');
const apply = get('use-kernel');
const kernel = radius => `${2 * radius + 1} × ${2 * radius + 1}`;
let selected;
apply.onclick = () => {
  const scene = renderer.source();
  if (scene && selected !== undefined) renderer.apply({ ...scene, pcf: selected });
};
experiment(renderer, {
  inputs: ['sample-budget'],
  payload: scene => ({ scene, sampleBudget: get('sample-budget').valueAsNumber }),
  clear() { selected = undefined; apply.disabled = true; rows(table, []); },
  render({ receivers, variants, selected: radius }) {
    rows(table, variants.map(v => [kernel(v.radius), v.averageSamples?.toFixed(2), v.meanError?.toFixed(4), `${v.covered}/${receivers}`, v.layers.map(layer => `${layer.falseLit}/${layer.falseShadow}`).join(' · '), v.probe?.visibility?.toFixed(2)]));
    if (radius === null) return '当前预算内没有覆盖完整的过滤核。';
    selected = radius;
    apply.disabled = false;
    return `按几何可见度的平均绝对误差选出 ${kernel(radius)}。`;
  },
});

bindAllocation(renderer);
await renderer.load();
