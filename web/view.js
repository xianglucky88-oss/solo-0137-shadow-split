import { get, rows } from './dom.js';
import { download } from './download.js';
import { screen } from './screen.js';

let current;
function render() { if (current) screen(get('frame'), current, get('mode').value); }

export function show(report) {
  current = report;
  get('pcf').value = report.pcf;
  get('png').disabled = false;
  const p = report.probe;
  const name = p?.subject === 'ground' ? '地面' : p?.subject ?? '天空';
  get('probe-value').textContent = p ? `像素 ${p.x}, ${p.y} · ${name} · ${p.index >= 0 ? `第 ${p.index + 1} 级` : '级联范围外'}${p.lookup?.visibility != null ? ` · 过滤后 ${Math.round(p.lookup.visibility * 100)}% · 几何 ${p.reference ? '受光' : '遮挡'}` : ''}` : '在画面上点选像素。';
  rows(get('layers'), report.stats.map(layer => [`${layer.near}–${layer.far}`, layer.texel.toFixed(3), layer.compared, layer.disagreements]));
  render();
}

export function bindProduct({ input, evaluate, status }) {
  get('mode').onchange = render;
  const apply = async changes => {
    try { input.replace({ ...input.read(), ...changes }); await evaluate(); }
    catch (error) { status.textContent = error.message; }
  };
  get('apply').onclick = () => apply({ pcf: Number(get('pcf').value) });
  get('frame').onclick = event => {
    if (!current) return;
    const rect = event.target.getBoundingClientRect();
    const side = Math.min(rect.width, rect.height);
    const location = [event.clientX - rect.left - (rect.width - side) / 2, event.clientY - rect.top - (rect.height - side) / 2];
    if (location.some(coord => coord < 0 || coord >= side)) return;
    apply({ probe: location.map(coord => Math.floor(current.size * coord / side)) });
  };
  get('png').onclick = () => get('frame').toBlob(blob => { if (blob) download(blob, 'shadow-split.png', 'image/png'); });
  get('file').onchange = async event => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 200_000) throw new Error('场景文件过大。');
      input.replace(JSON.parse(await file.text()));
      await evaluate();
    } catch { status.textContent = '场景文件无法读取。'; }
    finally { event.target.value = ''; }
  };
}
