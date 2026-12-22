/** The wheat grain that the particles form and that opens onto the hero. */
const STEPS = 28;

/** Half-width of the grain at height t (-1 top, 1 bottom), relative to its half-height. */
export const grainPoint = (t: number) => 0.62 * Math.pow(Math.max(0, 1 - t * t), 0.85);

function outline(size: number, cx: number, cy: number) {
  const points: string[] = [];
  const add = (i: number, side: 1 | -1) => {
    const t = -1 + (2 * i) / STEPS;
    points.push(`${(cx + side * size * grainPoint(t)).toFixed(1)}px ${(cy + t * size).toFixed(1)}px`);
  };
  for (let i = 0; i <= STEPS; i++) add(i, 1);
  for (let i = STEPS; i >= 0; i--) add(i, -1);
  return points.join(",");
}

/** Clip-path that shows only what is inside the grain. */
export const grainShape = (size: number, cx: number, cy: number) => `polygon(${outline(size, cx, cy)})`;

/** Clip-path that cuts a centred grain-shaped hole and keeps everything around it. */
export const grainHole = (size: number, w: number, h: number) =>
  `polygon(evenodd,0px 0px,${w}px 0px,${w}px ${h}px,0px ${h}px,0px 0px,${outline(size, w / 2, h / 2)})`;

/** Half-height at which the grain covers the whole viewport. */
export const coverSize = (w: number, h: number) => Math.max(w, h) * 1.15;
