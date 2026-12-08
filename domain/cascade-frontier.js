function ordered(first, second) {
  if (first.error !== second.error) return first.error - second.error;
  if (first.samples !== second.samples) return first.samples - second.samples;
  const different = first.radii.findIndex((radius, i) => radius !== second.radii[i]);
  return different < 0 ? 0 : first.radii[different] - second.radii[different];
}

export function cascadeFrontier(variants, counts) {
  let frontier = [{ samples: 0, error: 0, radii: [] }];
  for (const [index, receivers] of counts.entries()) {
    const options = variants.filter(variant => variant.layers[index].compared === receivers && (receivers || variant.radius === 0));
    const composed = frontier.flatMap(plan => options.map(({ radius, layers }) => ({
      radii: [...plan.radii, radius], samples: plan.samples + layers[index].samples, error: plan.error + layers[index].error,
    })));
    composed.sort((a, b) => a.samples - b.samples || ordered(a, b));
    let lowestError = Infinity;
    frontier = composed.filter(plan => {
      if (plan.error >= lowestError) return false;
      lowestError = plan.error;
      return true;
    });
  }
  return frontier;
}
