export function cascade(coords, pixels, snap) {
  const u = coords.map(p => p[0]), v = coords.map(p => p[1]);
  const minU = Math.min(...u), maxU = Math.max(...u), minV = Math.min(...v), maxV = Math.max(...v);
  const span = Math.max(maxU - minU, maxV - minV);
  const size = span * pixels / (pixels - 4);
  const step = size / pixels;
  const align = position => snap ? Math.round(position / step) * step : position;
  return { fromU: align((minU + maxU) / 2) - size / 2, fromV: align((minV + maxV) / 2) - size / 2, step, pixels };
}
