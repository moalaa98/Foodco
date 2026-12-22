"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { brands } from "@/lib/brands";
import { FoodcoLogo } from "./FoodcoLogo";
import { grow, plant, Stalk } from "./Wheat";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const site = "https://fnfuae.com";
const groups = [
  { title: "Company", links: [["Our story", `${site}/about/history/`], ["Sectors", `${site}/our-sectors/`], ["Investors", `${site}/investor-relations/`], ["Join us", `${site}/about/join-us/`], ["5PL Solutions", `${site}/5pl-solutions/`]] },
  { title: "Brands", links: brands.map((b) => [b.name, b.href]) },
  { title: "Follow", links: [["Instagram", "https://www.instagram.com/foodcouae/"], ["Facebook", "https://www.facebook.com/FOODCONationalFoodstuffUAE/"]] },
];
const legal = [["Sitemap", `${site}/sitemap/`], ["Terms and conditions", `${site}/terms-conditions/`], ["Privacy policy", `${site}/privacy-policy/`]];

/** A row across the horizon, tallest in the middle so phones crop to the best of it. */
const row = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
  x: 800 + i * 108, scale: 0.5 - Math.abs(i) * 0.012 - (i % 2 ? 0.09 : 0),
}));

export function Footer() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const field = root.current!.querySelector(".footer-field")!;
        plant(field);
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: field, start: "top 85%", end: "bottom 62%", scrub: true } });
        const stalks = [...field.querySelectorAll(".stalk")];
        stalks.forEach((s, i) => grow(tl, s, Math.abs(i - (stalks.length - 1) / 2) * 0.09));
      });
    },
    { scope: root },
  );
  return (
    <footer className="footer" id="contact" ref={root}>
      <svg className="footer-field" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {row.map((s) => <Stalk key={s.x} x={s.x} y={410} scale={s.scale} main={s.x === 800} />)}
      </svg>
      <div className="footer-ground">
        <div className="footer-top">
          <h2>Talk to us</h2>
          <div className="footer-reach">
            <a href="tel:600522526">600 522 526</a>
            <a href="mailto:customerservice@foodcouae.com">customerservice@foodcouae.com</a>
            <div className="footer-actions">
              <a className="btn btn-light" href="https://shop.fnfuae.com/">Order online</a>
              <a className="btn btn-line" href={`${site}/contact-us/`}>Contact us</a>
            </div>
          </div>
        </div>
        <div className="footer-links">
          <a href="#top" className="footer-logo" aria-label="Back to top"><FoodcoLogo /></a>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h3>{g.title}</h3>
              <ul>{g.links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="footer-legal">
          <span>© Foodco National Foodstuff PJSC</span>
          {legal.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
        </div>
      </div>
    </footer>
  );
}
