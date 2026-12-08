export function filter(grid, point, radius, bias) {
  const [u, v, depth] = point;
  const tx = Math.floor((u - grid.fromU) / grid.step), ty = Math.floor((v - grid.fromV) / grid.step);
  let count = 0, visible = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = tx + dx, y = ty + dy;
      if (x < 0 || y < 0 || x >= grid.pixels || y >= grid.pixels) continue;
      count++;
      visible += Number(depth + bias >= grid.layer[y * grid.pixels + x]);
    }
  }
  return { visibility: count ? visible / count : null, texel: [tx, ty], count };
}
