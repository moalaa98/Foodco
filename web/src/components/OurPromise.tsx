"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const points = [
  "More than 40 years of experience in the UAE",
  "Freshness and quality first, always",
  "Top products and services for every need",
  "Trusted by the best brands from around the world",
];

/** The two halves of the promise slide together, then each reason fills with ink as it is reached. */
export function OurPromise() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const lines = q("h2 span");
        gsap.timeline({ defaults: { ease: "power1.out" }, scrollTrigger: { trigger: q("h2")[0], start: "top bottom", end: "center 52%", scrub: true, invalidateOnRefresh: true } })
          .fromTo(lines[0], { x: () => innerWidth * -0.55 }, { x: 0 }, 0)
          .fromTo(lines[1], { x: () => innerWidth * 0.55 }, { x: 0 }, 0);
        q("li").forEach((li) => {
          gsap.fromTo(li, { backgroundSize: "0% 100%, 100% 100%" }, {
            backgroundSize: "100% 100%, 100% 100%", ease: "none",
            scrollTrigger: { trigger: li, start: "top 82%", end: "bottom 52%", scrub: true },
          });
        });
      });
    },
    { scope: root },
  );
  return (
    <section className="promise" id="promise" ref={root}>
      <h2><span>Committed to quality.</span> <span>Committed to you.</span></h2>
      <p>From our products to our service, packaging and delivery, traditional values and a modern approach bring you the best value and the best experience.</p>
      <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
    </section>
  );
}
