/**
 * Vector trace of the Foodco logo. The only file available was 130px wide.
 * Replace the paths with the client's original artwork when it arrives.
 */
const upper = "M83 202H97.4C100 213 104 220 110 227L154 270Q163 280 163 292V382L96 312Q83 298 83 282Z";
const lower = "M83 314L154 388Q165 400 165 416V503L94 428Q83 416 83 402Z";
const awn = "M82 66H89C90 130 92 175 97.6 203H83Z";
const mirror = "matrix(-1 0 0 1 342 0)";

const topGrain = "M167 24H175L178 100C180 125 188 138 202 152C215 165 222 178 222 194C222 212 214 224 202 236L171 272L140 236C128 224 119 212 119 194C119 178 126 165 140 152C154 138 162 125 164 100Z";

/** The ear in seven pieces, one for each brand in the intro. */
const ear = [
  { d: topGrain }, { d: awn }, { d: awn, transform: mirror }, { d: upper },
  { d: upper, transform: mirror }, { d: lower }, { d: lower, transform: mirror },
].map((piece, i) => <g key={i} className="ear-piece"><path {...piece} /></g>);

/** Where the ear sits inside the logo, in logo units. */
export const EAR = { x: 82, y: 24, width: 178, height: 479, logoWidth: 1040 };

/** The ear for drawing inside another SVG, in logo units. */
export const EarPieces = () => <>{ear}</>;

/** The wheat ear on its own. */
export function WheatEar({ className }: { className?: string }) {
  return (
    <svg viewBox={`${EAR.x} ${EAR.y} ${EAR.width} ${EAR.height}`} className={className} aria-hidden="true">
      <g fill="#c19b2e">{ear}</g>
    </svg>
  );
}

export function FoodcoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1040 544" className={className} role="img" aria-label="Foodco">
      <rect x="4" y="4" width="1032" height="536" rx="20" fill="#fff" stroke="#c19b2e" strokeWidth="8" />
      <g fill="#c19b2e">{ear}</g>
      <g fill="none" stroke="#5b820f" strokeWidth="20">
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M912 212H930Q948 212 948 194V168Q948 131 911 131Q875 131 875 170Q875 212 912 212H700Q660 212 660 170Q660 131 696 131Q732 131 732 168V215Q732 262 690 262H674" />
          <path d="M578 131H590Q630 131 630 180V196Q630 212 614 212H556" />
          <path d="M504 76L450 110Q438 120 455 128Q516 150 516 200Q516 212 502 212H354Q314 212 314 170Q314 131 350 131Q386 131 386 168V215Q386 262 344 262H328" />
        </g>
        <circle cx="914" cy="94" r="13" fill="#5b820f" stroke="none" />
        <path d="M315 463V318H407M315 383H387M740 308V463M843 371H822A42 42 0 0 0 822 455H843" />
        <circle cx="459" cy="413" r="42" /><circle cx="580" cy="413" r="42" />
        <circle cx="698" cy="413" r="42" /><circle cx="906" cy="413" r="42" />
      </g>
    </svg>
  );
}
