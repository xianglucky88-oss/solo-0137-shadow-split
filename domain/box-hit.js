const EPSILON = 1e-8;

export function boxHit({ from, dir }, box) {
  let near = -Infinity, far = Infinity;
  let enter = null, exit = null;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < EPSILON) {
      if (from[i] < box.min[i] || from[i] > box.max[i]) return null;
      continue;
    }
    const a = (box.min[i] - from[i]) / dir[i];
    const b = (box.max[i] - from[i]) / dir[i];
    if (Math.min(a, b) > near) {
      near = Math.min(a, b);
      enter = [0, 0, 0]; enter[i] = -Math.sign(dir[i]);
    }
    if (Math.max(a, b) < far) {
      far = Math.max(a, b);
      exit = [0, 0, 0]; exit[i] = Math.sign(dir[i]);
    }
    if (near > far) return null;
  }
  if (near > EPSILON) return { distance: near, normal: enter };
  return far > EPSILON ? { distance: far, normal: exit } : null;
}
