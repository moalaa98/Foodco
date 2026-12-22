"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef, useState } from "react";
import { brands } from "@/lib/brands";
import { coverSize, grainHole } from "@/lib/grain";
import { createParticles, joinShapes, type Particles, sampleImage, sortByX } from "@/lib/particles";
import { EAR, FoodcoLogo, WheatEar } from "./FoodcoLogo";

gsap.registerPlugin(useGSAP);

const INTRO_KEY = "foodco-intro-seen";

/** Which piece of the ear each brand becomes, picked so flight paths rarely cross. */
const PIECE_FOR_BRAND = [1, 3, 0, 2, 5, 4, 6];

/** Turns the inline logo into an image that can be sampled for particles. */
async function rasterize(svg: SVGSVGElement) {
  const { width, height } = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  const image = new window.Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  return image;
}

/**
 * The Foodco logo breaks into particles that become the seven brand logos.
 * Each brand then turns into one piece of the Foodco wheat ear, and the ear
 * rises into the logo above the hero.
 */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});
  const [gone, setGone] = useState(false);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;

      const finish = () => {
        try { sessionStorage.setItem(INTRO_KEY, "1"); } catch {}
        document.documentElement.dataset.intro = "done";
        onDone();
        setGone(true);
      };

      if (document.documentElement.dataset.intro !== "play") {
        finish();
        return;
      }

      let cancelled = false;
      let revealed = false;
      let tl: gsap.core.Timeline | undefined;
      let particles: Particles | null = null;
      const width = el.clientWidth;
      const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };

      window.scrollTo(0, 0);
      const block = (e: Event) => e.preventDefault();
      const keys = (e: KeyboardEvent) => {
        if (e.key === "Escape") skip.current();
        else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home"].includes(e.key)) e.preventDefault();
      };
      // Particle positions are measured once, so a rotated phone goes straight to the page.
      const resized = () => { if (el.clientWidth !== width) skip.current(); };
      el.addEventListener("wheel", block, { passive: false });
      el.addEventListener("touchmove", block, { passive: false });
      window.addEventListener("keydown", keys);
      window.addEventListener("resize", resized);

      skip.current = contextSafe(() => {
        if (revealed) return;
        cancelled = true;
        tl?.kill();
        reveal();
        gsap.to(el, { autoAlpha: 0, duration: 0.4, ease: "power2.out", onComplete: finish });
      });

      const q = gsap.utils.selector(el);
      const lockup = q(".intro-lockup")[0] as HTMLElement;
      const svg = lockup.querySelector("svg")!;
      const canvas = q("canvas")[0] as HTMLCanvasElement;
      const stage = q(".intro-stage")[0] as HTMLElement;
      const images = q(".intro-cell img") as HTMLImageElement[];

      const w = el.clientWidth, h = el.clientHeight;
      const small = w < 700;

      const build = contextSafe((logo: HTMLImageElement | null) => {
        if (cancelled) return;
        if (logo) {
          const each = small ? 2400 : 4600;
          const count = each * brands.length;
          particles = createParticles(canvas, [
            sortByX(sampleImage(logo, svg.getBoundingClientRect(), count), w * 0.12),
            joinShapes(images.map((img) => sampleImage(img, img.getBoundingClientRect(), each))),
          ], small ? 1.9 : 2.2);
        }

        const cells = q(".intro-cell") as HTMLElement[];
        const ear = q(".intro-ear")[0] as HTMLElement;
        const pieces = q(".intro-ear .ear-piece") as unknown as SVGGElement[];
        const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        const earRect = ear.getBoundingClientRect();
        const unit = EAR.width / earRect.width;
        const s = { morph: 0, hole: 0 };
        const draw = () => particles?.draw(s.morph);

        tl = gsap.timeline({ onComplete: finish });
        tl.to({}, { duration: 0.55 })
          // Logo to particles. The sharp logo hands over to the identical particle one.
          .addLabel("break")
          .call(draw, [], "break")
          .set(canvas, { autoAlpha: 1 }, "break")
          .to(lockup, { autoAlpha: 0, duration: 0.18, ease: "none" }, "break+=0.02")
          .to(s, { morph: 1, duration: 1.75, ease: "power1.inOut", onUpdate: draw }, "break+=0.1")
          // Particles to seven logos, which sharpen into the real artwork.
          .addLabel("brands", "-=0.2")
          .to(cells, { autoAlpha: 1, duration: 0.3, ease: "none" }, "brands")
          .to(canvas, { autoAlpha: 0, duration: 0.2, ease: "none" }, "brands+=0.3")
          .addLabel("turn", "brands+=1.45")
          .set(ear, { autoAlpha: 1 }, "turn");

        cells.forEach((cell, i) => {
          const piece = pieces[PIECE_FOR_BRAND[i]];
          const from = middle(cell.getBoundingClientRect());
          const home = middle(piece.getBoundingClientRect());
          const side = from.x < w / 2 ? -1 : 1;
          const turn = `turn+=${i * 0.055}`;
          const fly = `turn+=${0.95 + i * 0.06}`;
          gsap.set(piece, {
            x: (from.x - home.x) * unit, y: (from.y - home.y) * unit,
            scale: 0, rotation: side * 100, transformOrigin: "50% 50%",
          });
          // The logo folds into a golden piece of the ear...
          tl!.to(cell, { scale: 0.1, rotation: side * -25, duration: 0.42, ease: "back.in(1.6)" }, turn)
            .set(cell, { autoAlpha: 0 }, `${turn}+=0.42`)
            .to(piece, { scale: small ? 0.8 : 1, rotation: side * 28, duration: 0.5, ease: "back.out(2.2)" }, `${turn}+=0.34`)
            // ...which curves in and locks into place.
            .to(piece, { x: 0, duration: 0.8, ease: "power2.inOut" }, fly)
            .to(piece, { y: 0, duration: 0.8, ease: "power4.inOut" }, fly)
            .to(piece, { rotation: 0, scale: 1, duration: 0.8, ease: "power3.inOut" }, fly);
        });

        // The ear lands exactly on the ear inside the header logo.
        const logoRect = document.querySelector("[data-header-logo]")!.getBoundingClientRect();
        const k = logoRect.width / EAR.logoWidth;
        tl.addLabel("whole", "-=0.06")
          .to(ear, { scale: 1.1, duration: 0.16, ease: "power2.out" }, "whole")
          .to(ear, { scale: 1, duration: 0.34, ease: "back.out(2.5)" }, "whole+=0.16")
          .addLabel("open", "whole+=0.6")
          .call(reveal, [], "open")
          .set(q(".intro-base"), { autoAlpha: 0 }, "open")
          .to(q(".intro-skip"), { autoAlpha: 0, duration: 0.2 }, "open")
          .to(ear, {
            x: logoRect.left + (EAR.x + EAR.width / 2) * k - middle(earRect).x,
            duration: 1.1, ease: "power2.inOut",
          }, "open")
          .to(ear, {
            y: logoRect.top + (EAR.y + EAR.height / 2) * k - middle(earRect).y,
            scale: (EAR.width * k) / earRect.width,
            duration: 1.1, ease: "power3.inOut",
          }, "open")
          .to(s, {
            hole: 1, duration: 1.2, ease: "power3.inOut",
            onUpdate: () => { stage.style.clipPath = grainHole(coverSize(w, h) * s.hole, w, h); },
          }, "open");
      });

      // Start once the logos can be painted, or give up on particles on a very slow network.
      const ready = Promise.all([rasterize(svg), ...images.map((img) => img.decode())]).then(([logo]) => logo as HTMLImageElement);
      Promise.race([ready, new Promise<null>((r) => setTimeout(() => r(null), 4000))])
        .catch(() => null)
        .then(build);

      return () => {
        cancelled = true;
        particles?.destroy();
        el.removeEventListener("wheel", block);
        el.removeEventListener("touchmove", block);
        window.removeEventListener("keydown", keys);
        window.removeEventListener("resize", resized);
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className="intro">
      <div className="intro-base" />
      <div className="intro-stage" />
      <div className="intro-lockup"><FoodcoLogo /></div>
      <div className="intro-row">
        {brands.map((b) => (
          <div key={b.slug} className="intro-cell">
            <Image src={`/brands/${b.slug}.webp`} alt="" width={b.width} height={b.height} loading="eager" sizes="(max-width: 700px) 40vw, 384px" />
          </div>
        ))}
      </div>
      <div className="intro-ear"><WheatEar /></div>
      <canvas aria-hidden="true" />
      <button type="button" className="intro-skip" onClick={() => skip.current()}>Skip intro</button>
    </div>
  );
}
