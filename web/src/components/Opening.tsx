"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { FoodcoLogo } from "./FoodcoLogo";
import { Intro } from "./Intro";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// These pages still live on the current site until they are rebuilt here.
const site = "https://fnfuae.com";
const nav = [
  { label: "About", href: "#about" },
  { label: "Brands", href: "#brands" },
  { label: "Sectors", href: `${site}/our-sectors/` },
  { label: "News", href: "#news" },
  { label: "Investors", href: `${site}/investor-relations/` },
];

/** Hero entrance. Call inside a GSAP context so it is cleaned up. */
function playHero() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    gsap.set(".site-logo, .hero-in, .hero-line > span", { autoAlpha: 1 });
    return;
  }
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .fromTo(".hero-photo", { scale: 1.22 }, { scale: 1, duration: 2.2 }, 0)
    .fromTo(".site-logo", { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.7)
    .fromTo(".hero-line > span",
      { yPercent: 108, autoAlpha: 1, fontWeight: 300 },
      { yPercent: 0, fontWeight: 700, duration: 1.15, stagger: 0.12 }, 0.45)
    .fromTo(".hero-in", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.95);
}

export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      // Without an intro nothing else starts the hero, so it starts itself.
      if (document.documentElement.dataset.intro !== "play") playHero();

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        })
          .to(".hero-drift", { yPercent: 14 }, 0)
          .to(".hero-copy", { yPercent: -18 }, 0);
      });
    },
    { scope: root },
  );

  const reveal = contextSafe(playHero);

  const done = () => {
    // Keep scrubbed scroll animation tight once the intro no longer needs smoothing.
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();
  };

  return (
    <div ref={root}>
      <Intro onReveal={reveal} onDone={done} />
      <header className="site-header">
        <a href="#top" className="site-logo" data-header-logo aria-label="Foodco home"><FoodcoLogo /></a>
        <nav className="site-nav" aria-label="Main">
          {nav.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
        </nav>
        <a className="btn btn-solid site-contact" href={`${site}/contact-us/`}>Contact us</a>
        <details ref={menu} className="site-menu">
          <summary>Menu</summary>
          <nav aria-label="Mobile" onClick={() => { if (menu.current) menu.current.open = false; }}>
            {nav.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
            <a href={`${site}/contact-us/`}>Contact us</a>
          </nav>
        </details>
      </header>
      {/* Photo: Shakib Uzzaman, Unsplash License (mirrored). unsplash.com/photos/r4M3EY2w9gE */}
      <section className="hero" id="top">
        <div className="hero-drift">
          <Image className="hero-photo" src="/images/hero-rice.jpg" alt="Ripe rice ears bending over a green field in warm sunlight" fill preload sizes="(max-aspect-ratio: 5/3) 170vh, 100vw" />
        </div>
        <div className="hero-copy">
          <h1 aria-label="The good taste of life">
            <span className="hero-line" aria-hidden="true"><span>The good</span></span>
            <span className="hero-line" aria-hidden="true"><span>taste of life</span></span>
          </h1>
          <p className="hero-in">Rice, oils and pantry favorites from seven brands, rooted in Abu Dhabi since 1979.</p>
          <div className="hero-actions hero-in">
            <a className="btn btn-solid" href="#brands">Explore our brands</a>
            <a className="btn btn-light" href={`${site}/about/history/`}>Read our story</a>
          </div>
        </div>
      </section>
    </div>
  );
}
