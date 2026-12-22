"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { grow, LEAF_HEIGHTS, parts, plant, Stalk } from "./Wheat";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** From fnfuae.com/about/history. */
const milestones = [
  { year: 1979, text: "Founded in Abu Dhabi by Emiri Decree." },
  { year: 2006, text: "A new company takes on food storage and distribution." },
  { year: 2019, text: "Two companies merge into Foodco National Foodstuff, based in Mina Zayed." },
  { year: 2023, text: "New brands in more categories, growing across the region." },
];

/** One stalk per brand. The first is the one that grows with the years. */
const stalks = [
  { x: 400, scale: 1 },
  { x: 285, scale: 0.7 }, { x: 520, scale: 0.74 },
  { x: 185, scale: 0.55 }, { x: 625, scale: 0.58 },
  { x: 105, scale: 0.42 }, { x: 695, scale: 0.45 },
];

/**
 * The company's story as a plant. A seed drops out of the title, the stem
 * climbs a step for each year that matters, and it ends as a field of seven ears.
 * Without motion the same content is laid out as a plain section.
 */
export function AboutUs() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current!;
        section.dataset.pinned = "true";
        const q = gsap.utils.selector(section);
        const one = <T extends Element = HTMLElement>(s: string) => section.querySelector<T>(s)!;
        const stage = one(".about-stage"), title = one("h2"), o = one(".about-o"), seed = one(".about-seed");
        const ground = one(".about-ground"), panels = q(".about-years li, .about-closing") as HTMLElement[];
        const main = one<SVGGElement>(".stalk-main"), svg = one<SVGSVGElement>(".about-field");
        const others = (q(".stalk") as unknown as SVGGElement[]).filter((s) => s !== main);

        // The title lands as a small heading above the story.
        const small = () => Math.max(34, stage.clientWidth * 0.036) / parseFloat(getComputedStyle(title).fontSize);
        // Layout positions, so the title's own movement never skews them.
        const seedAt = () => ({
          x: title.offsetLeft + o.offsetLeft + o.offsetWidth / 2,
          y: title.offsetTop + o.offsetTop + o.offsetHeight * 0.62,
        });
        const soil = () => {
          const box = svg.getBoundingClientRect(), frame = stage.getBoundingClientRect();
          const unit = Math.min(box.width / 800, box.height / 800);
          return { x: box.left - frame.left + box.width / 2, y: ground.offsetTop + 40 * unit };
        };

        gsap.set(seed, { xPercent: -50, yPercent: -50 });
        const length = plant(svg);
        gsap.set(q(".about-line > span"), { yPercent: 145 });
        gsap.set(q(".about-in"), { autoAlpha: 0 });

        // The title rises letter by letter while the section scrolls in.
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: section, start: "top 78%", end: "top 5%", scrub: true, invalidateOnRefresh: true } })
          .fromTo(q(".about-ch > span"), { yPercent: 105 }, { yPercent: 0, duration: 1, stagger: 0.12, ease: "power2.out" }, 0)
          .fromTo(seed, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, ">-0.4");

        const sway = gsap.quickTo(q(".stalk-sway"), "rotation", { duration: 0.9, ease: "power2.out" });
        const rest = () => sway(0);
        ScrollTrigger.addEventListener("scrollEnd", rest);

        // One panel per year, then the closing words. The scroll only picks which one shows:
        // the change plays by itself, so it never rests between two years.
        const starts = [1.05, 2, 3, 4, 4.9];
        let active = -1;
        const show = (next: number) => {
          if (next === active) return;
          const dir = next > active ? 1 : -1;
          panels.forEach((panel, i) => {
            const lines = panel.querySelectorAll(".about-line > span"), rest = panel.querySelectorAll(".about-in");
            panel.inert = i !== next;
            if (i === next) {
              gsap.fromTo(lines, { yPercent: 145 * dir }, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: "power3.out", overwrite: true });
              gsap.fromTo(rest, { autoAlpha: 0, y: 24 * dir }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.18, stagger: 0.08, ease: "power2.out", overwrite: true });
            } else if (i === active) {
              gsap.to(lines, { yPercent: -145 * dir, duration: 0.45, ease: "power3.out", overwrite: true });
              gsap.to(rest, { autoAlpha: 0, duration: 0.15, overwrite: true });
            } else {
              gsap.set(lines, { yPercent: 145, overwrite: true });
              gsap.set(rest, { autoAlpha: 0, overwrite: true });
            }
          });
          active = next;
        };
        panels.forEach((panel) => { panel.inert = true; });
        const pick = (self: ScrollTrigger) => {
          const t = self.progress * self.animation!.duration();
          show(starts.filter((start) => t >= start).length - 1);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true,
            onRefresh: pick,
            onUpdate: (self) => {
              pick(self);
              // Stalks lean with the speed of the scroll, then settle.
              sway(gsap.utils.clamp(-5, 5, self.getVelocity() / -500));
            },
          },
        });

        // Seed to soil.
        tl.fromTo(seed, { x: () => seedAt().x }, { x: () => soil().x, duration: 0.7, ease: "sine.inOut" }, 0.1)
          .fromTo(seed, { y: () => seedAt().y }, { y: () => soil().y, duration: 0.7, ease: "power2.in" }, 0.1)
          .fromTo(seed, { rotation: 0 }, { rotation: 260, duration: 0.7 }, 0.1)
          .fromTo(title, { scale: 1, y: 0 }, { scale: small, y: () => stage.clientHeight * -0.03, duration: 0.8, ease: "power2.inOut" }, 0.45);

        // Each year takes the stem past its next leaf, which then opens.
        const stem = parts(main, ".stem"), leaf = parts(main, ".leaf");
        LEAF_HEIGHTS.forEach((height, i) => {
          tl.to(stem, { strokeDashoffset: length - height - 50, duration: 0.95 }, i + 0.8)
            .to(leaf[i], { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(1.4)" }, i + 1.4);
        });

        // The Foodco ear opens, then the rest of the field comes up around it.
        tl.to(stem, { strokeDashoffset: 0, duration: 0.35 }, 4.75)
          .to(parts(main, ".ear-piece").reverse(), { scale: 1, duration: 0.4, stagger: 0.05, ease: "back.out(1.7)" }, 5);
        others.forEach((s, i) => grow(tl, s, 5.05 + i * 0.07));
        tl.to({}, { duration: 0.35 }, 6.2);

        return () => {
          ScrollTrigger.removeEventListener("scrollEnd", rest);
          delete section.dataset.pinned;
          panels.forEach((panel) => { panel.inert = false; });
          gsap.killTweensOf(q(".about-line > span, .about-in"));
          gsap.set(q(".about-line > span, .about-in"), { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="about" className="about" ref={root}>
      <div className="about-stage">
        <h2 aria-label="About us">
          {[..."About us"].map((c, i) => c === " " ? " " : (
            <span key={i} className={c === "o" ? "about-ch about-o" : "about-ch"} aria-hidden="true"><span>{c}</span></span>
          ))}
        </h2>
        <svg className="about-seed" viewBox="0 0 40 64" aria-hidden="true"><path fill="#c19b2e" d="M20 0C34 14 40 24 40 34C40 48 30 58 20 64C10 58 0 48 0 34C0 24 6 14 20 0Z" /></svg>
        <svg className="about-field" viewBox="0 0 800 800" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          {[...stalks].reverse().map((s) => <Stalk key={s.x} {...s} y={800} main={s.scale === 1} />)}
        </svg>
        <ol className="about-years">
          {milestones.map((m) => (
            <li key={m.year}>
              <h3><span className="about-line"><span>{m.year}</span></span></h3>
              <p className="about-in">{m.text}</p>
            </li>
          ))}
        </ol>
        <div className="about-closing">
          <h3 aria-label="Taste the quality in every bite">
            {["Taste the quality", "in every bite"].map((l) => <span key={l} className="about-line" aria-hidden="true"><span>{l}</span></span>)}
          </h3>
          <p className="about-in">Good is not good enough for us. We keep raising the benchmark with tasty, healthy and fairly priced food, for the tastes of today and tomorrow.</p>
          <a className="btn btn-solid about-in" href="https://fnfuae.com/about/history/">Read our story</a>
        </div>
        <div className="about-ground" aria-hidden="true" />
      </div>
    </section>
  );
}
