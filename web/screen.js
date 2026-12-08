const colors = [[30, 36, 43], [245, 167, 83], [101, 195, 217], [160, 201, 115], [175, 122, 235]];

export function screen(canvas, report, mode) {
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.height = report.size;
  const image = ctx.createImageData(report.size, report.size);
  const bytes = atob(report[mode]);
  for (let i = 0; i < report.size ** 2; i++) {
    const rgb = mode === 'levels' ? colors[bytes.charCodeAt(i)] : [0, 1, 2].map(c => bytes.charCodeAt(i * 3 + c));
    image.data.set([...rgb, 255], i * 4);
  }
  ctx.putImageData(image, 0, 0);
  const p = report.probe;
  if (p) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    ctx.strokeRect(p.x - 2, p.y - 2, 5, 5);
  }
}
