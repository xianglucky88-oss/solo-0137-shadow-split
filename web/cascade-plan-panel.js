import { get, rows } from './dom.js';
import { requestDepth } from './client.js';
import { experiment } from './experiment.js';

import { screen } from './screen.js';

const failures = { 'no-receivers': '没有可比较的受光接收像素。', uncovered: '阴影图集覆盖不足。', 'over-budget': '预算低于完整覆盖所需的最少采样数。' };

export function bindAllocation(workspace) {
  const table = get('depth-rows');
  const canvas = get('depth-frame');
  const budget = get('depth-budget');
  get('input').addEventListener('workspace-ready', () => {
    budget.max = (workspace.source().size ?? 100) ** 2 * 25;
    if (budget.valueAsNumber > Number(budget.max)) budget.value = budget.max;
  });
  experiment(workspace, {
    request: requestDepth, buttonId: 'depth-run', noteId: 'depth-note', inputs: ['depth-budget'],
    payload: scene => ({ scene, maxSamples: budget.valueAsNumber }),
    clear() { rows(table, []); canvas.hidden = true; },
    render(result, scene) {
      rows(table, result.frontier.map(plan => [plan.radii.join(' / '), plan.samples, plan.error.toFixed(3), plan.samples === result.selected?.samples ? '已选' : '']));
      if (!result.render) return failures[result.status];
      canvas.hidden = false;
      screen(canvas, { ...result.render, size: scene.size ?? 100 }, 'mapped');
      return `逐级半径 ${result.selected.radii.join(' / ')}，使用 ${result.selected.samples}/${result.maxSamples} 次采样。`;
    },
  });
}
