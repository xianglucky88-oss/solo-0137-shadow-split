import { requireInput } from '../server/errors.js';
import { sub, cross } from './vector.js';

const number = (x, low, high) => Number.isFinite(x) && x >= low && x <= high;
const vector = (v, low, high) => Array.isArray(v) && v.length === 3 && v.every(x => number(x, low, high));

export function config(input) {
  requireInput(input?.version === 1, '场景版本须为 1。');
  const { eye, aim, sun, boxes, cuts, fov = 46, size = 100, atlas = 40, pcf = 1, bias = 0.04, snap = true, probe = null } = input;
  requireInput(vector(eye, -30, 30) && eye[1] > 0 && vector(aim, -30, 30) && Math.hypot(...cross(sub(aim, eye), [0, 1, 0])) > 0.001, '相机须位于地面上方，视向不可竖直。');
  requireInput(vector(sun, -4, 4) && sun[1] > 0.12, '主光方向须高于地面。');
  requireInput(Array.isArray(boxes) && boxes.length > 0 && boxes.length <= 24, '场景须含 1 至 24 个方体。');
  const names = new Set();
  for (const box of boxes) {
    requireInput(typeof box?.id === 'string' && box.id.length > 0 && box.id.length <= 30 && !names.has(box.id), '方体名称须唯一。');
    requireInput(vector(box.min, -24, 24) && vector(box.max, -24, 24) && box.min[1] >= 0 && box.max.every((v, i) => v - box.min[i] >= 0.05) && vector(box.color, 0, 1), '方体坐标、地面或线性颜色无效。');
    names.add(box.id);
  }
  requireInput(Array.isArray(cuts) && cuts.length >= 2 && cuts.length <= 5 && cuts.every((v, i) => number(v, 0.1, 60) && (i === 0 || v - cuts[i - 1] >= 0.2)), '分级距离须严格递增。');
  requireInput(number(fov, 22, 75) && Number.isInteger(size) && number(size, 32, 144) && Number.isInteger(atlas) && number(atlas, 12, 96), '相机或深度图尺寸超出范围。');
  requireInput([0, 1, 2].includes(pcf) && number(bias, 0, 2) && typeof snap === 'boolean', '过滤半径、比较偏置或吸附开关无效。');
  requireInput(probe === null || Array.isArray(probe) && probe.length === 2 && probe.every(v => Number.isInteger(v) && number(v, 0, size - 1)), '探针须为画幅内的整数像素。');
  return { eye, aim, sun, boxes, cuts, fov, size, atlas, pcf, bias, snap, probe };
}
