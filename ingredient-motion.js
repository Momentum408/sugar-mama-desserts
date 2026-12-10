// Coordinates are relative to the scene's 720-unit stage, with the swirl at x=360.
export function ingredientPose(index, size, phase, arrival, departure, halfWidth) {
  const side = index % 2 ? 1 : -1;
  const lane = Math.floor(index / 2);
  const front = (index === 1 || index === 2);
  const angle = phase * Math.PI + index * 1.9;
  const radius = Math.min(halfWidth * (front ? .46 : .66), front ? 150 : 232);
  const rest = radius + Math.sin(angle) * 9;
  const reach = halfWidth + size * .85;
  const distance = arrival * rest + departure * (reach - rest);
  const rise = [211, 279, 313, 204, 262][index % 5] + Math.cos(angle) * 13;
  const z = -125 * (1 - arrival) + (front ? 96 : -65) * arrival;
  return {
    x: 360 + side * distance,
    y: 254 + (rise - 254) * arrival - departure * (24 + lane * 9),
    z,
    size: size * (front ? 1 : .79) * (.44 + .56 * arrival),
    rotation: side * (.12 + .13 * Math.sin(angle) + .7 * departure - .34 * (1 - arrival)),
    aspect: .98,
    alpha: Math.min(1, arrival * 3) * Math.min(1, (1 - departure) * 3)
  };
}
