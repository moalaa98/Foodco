"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { type CSSProperties, useRef } from "react";
import { brands } from "@/lib/brands";
import { coverSize, grainShape } from "@/lib/grain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Share of each brand's scroll spent opening. The rest holds it still to be read. */
const OPENING = 0.64;

/**
 * One full screen per brand. Scrolling grows a wheat grain from the bottom of
 * the screen until the next brand fills it. Without motion the screens stack.
 */
export function BrandScenes() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current!;
        const stage = section.querySelector<HTMLElement>(".brands-stage")!;
        const scenes = [...section.querySelectorAll<HTMLElement>(".scene")];
        const title = section.querySelector<HTMLElement>("h2")!;
        section.dataset.pinned = "true";

        let w = 0, h = 0;
        const measure = () => { w = stage.clientWidth; h = stage.clientHeight; };
        measure();

        let active = -2;
        // Covered brands stay in the page, so keep them out of the tab order.
        const activate = (index: number) => {
          if (index === active) return;
          active = index;
          scenes.forEach((scene, i) => { scene.inert = i !== index; });
        };
        activate(-1);

        const total = scenes.length + 0.15;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onRefresh: measure,
            onUpdate: (self) => activate(Math.floor(self.progress * total + 1 - OPENING * 0.75) - 1),
          },
        });

        scenes.forEach((scene, i) => {
          const state = { p: 0 };
          const paint = () => {
            const { p } = state;
            scene.style.visibility = p > 0 ? "visible" : "hidden";
            // The grain rises from the bottom edge to the middle as it grows.
            scene.style.clipPath = p >= 1 ? "none" : grainShape(coverSize(w, h) * p, w / 2, h * (1.02 - 0.52 * Math.min(1, p * 1.6)));
          };
          paint();

          const before = i === 0 ? title : scenes[i - 1].querySelector(".scene-in");
          tl.to(state, { p: 1, duration: OPENING, ease: "power2.in", onUpdate: paint }, i)
            .fromTo(before, { scale: 1, yPercent: 0 }, { scale: 0.8, yPercent: -14, duration: OPENING, immediateRender: false }, i)
            .fromTo(scene.querySelector("img"),
              { scale: 0.3, yPercent: 70, rotation: i % 2 ? 14 : -14 },
              { scale: 1, yPercent: 0, rotation: 0, duration: OPENING * 0.85, ease: "power2.out" }, i + OPENING * 0.25)
            .fromTo(scene.querySelectorAll(".scene-text > *"),
              { y: () => h * 0.3, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: OPENING * 0.42, stagger: 0.04, ease: "power2.out" }, i + OPENING * 0.68);
        });
        tl.to({}, { duration: 0.01 }, total - 0.01);

        return () => {
          delete section.dataset.pinned;
          scenes.forEach((scene) => { scene.inert = false; scene.style.removeProperty("visibility"); scene.style.removeProperty("clip-path"); });
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="brands" className="brands" ref={root} style={{ "--count": brands.length } as CSSProperties}>
      <div className="brands-stage">
        <h2>Our brands</h2>
        {brands.map((b) => (
          <article key={b.slug} className="scene" style={{ "--tile": b.color, "--ink": b.ink } as CSSProperties}>
            <div className="scene-in">
              <Image src={`/brands/${b.slug}.webp`} alt={`${b.name} logo`} width={b.width} height={b.height} sizes="(max-width: 900px) 74vw, 620px" />
              <div className="scene-text">
                <h3>{b.name}</h3>
                <p>{b.about}</p>
                <a className="btn" href={b.href} aria-label={`See more about ${b.name}`}>See more</a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
