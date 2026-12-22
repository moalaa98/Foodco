import gsap from "gsap";
import { EarPieces } from "./FoodcoLogo";

/** Leaves up the stem: where each attaches, and which way it leans. */
const leaves = [
  { x: -3, y: -80, scale: 1 }, { x: -2, y: -165, scale: -0.95 },
  { x: 2, y: -255, scale: 0.8 }, { x: 6, y: -340, scale: -0.66 },
];
export const LEAF_HEIGHTS = leaves.map((l) => -l.y);

/** A wheat stalk standing at x, y, topped with the ear from the Foodco logo. */
export function Stalk({ x, y, scale, main }: { x: number; y: number; scale: number; main?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={main ? "stalk stalk-main" : "stalk"}>
      <g className="stalk-sway">
        <path className="stem" d="M0 20C-8 -150 -4 -320 16 -478" />
        {leaves.map((l) => (
          <g key={l.y} transform={`translate(${l.x} ${l.y}) scale(${l.scale} ${Math.abs(l.scale)})`}>
            <path className="leaf" d="M0 0C22 -84 96 -150 218 -128C140 -112 62 -66 0 0Z" />
          </g>
        ))}
        <g transform="translate(16 -470) rotate(5) scale(0.62) translate(-171 -503)" className="ear"><EarPieces /></g>
      </g>
    </g>
  );
}

export const parts = (stalk: Element, name: string) => [...stalk.querySelectorAll<SVGElement>(name)];

/** Takes every stalk back to a seed. Returns the full stem length. */
export function plant(field: Element) {
  gsap.set(parts(field, ".leaf"), { transformOrigin: "0% 100%", scale: 0, rotation: 50 });
  gsap.set(parts(field, ".ear-piece"), { transformOrigin: "50% 100%", scale: 0 });
  gsap.set(parts(field, ".stalk-sway"), { svgOrigin: "0 0" });
  const length = field.querySelector<SVGPathElement>(".stem")!.getTotalLength();
  gsap.set(parts(field, ".stem"), { strokeDasharray: `${length} ${length * 2}`, strokeDashoffset: length + 10 });
  return length;
}

/** Adds one stalk growing from soil to open ear, about 0.9 long. */
export function grow(tl: gsap.core.Timeline, stalk: Element, at: number) {
  tl.to(parts(stalk, ".stem"), { strokeDashoffset: 0, duration: 0.6 }, at)
    .to(parts(stalk, ".leaf"), { scale: 1, rotation: 0, duration: 0.4, stagger: 0.07, ease: "back.out(1.4)" }, at + 0.15)
    .to(parts(stalk, ".ear-piece").reverse(), { scale: 1, duration: 0.3, stagger: 0.03, ease: "back.out(1.7)" }, at + 0.5);
}
