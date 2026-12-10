const lanes = [3.5, 5.05, .8, 2.2, 4.35, 1.45];

function ease(start, end, time) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Project the original tilted orbit into the same coordinate system as the cone.
// Each flavor spirals out from the swirl, orbits it, then folds back into its center.
export function ingredientPose(index, size, phase, flavorIndex = 0, spread = 1, startsOpen = false) {
  const delay = index * .018;
  const emergence = startsOpen ? 1 : ease(0, .24 + delay, phase);
  const departure = ease(.40 + delay, .94 + delay * .5, phase);
  const openness = emergence * (1 - departure);
  const turn = phase * (flavorIndex % 2 ? -.95 : 1.05) * Math.PI;
  const angle = lanes[index % lanes.length] + turn + flavorIndex * .12;
  const depth = Math.sin(angle) * 250 * openness;
  const perspective = 800 / (800 - depth);

  return {
    x: 360 + Math.cos(angle) * 234 * openness * perspective * spread,
    y: 270 + (-38 + Math.sin(angle) * 58) * openness * perspective,
    z: depth,
    size: size * perspective * (.52 + .48 * openness),
    rotation: (index % 2 ? -.22 : .18) + turn * .46 + Math.sin(angle) * .22,
    aspect: .87 + .13 * Math.cos(angle * .7) ** 2,
    alpha: ease(0, .24, openness)
  };
}
