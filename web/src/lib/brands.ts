export type Brand = {
  slug: string;
  name: string;
  about: string;
  /** Panel color when the brand is open, and the text color that reads on it. */
  color: string;
  ink: string;
  width: number;
  height: number;
  href: string;
};

const site = "https://fnfuae.com";

// Copy is condensed from each brand's page on the current site.
export const brands: Brand[] = [
  { slug: "shehrazade", name: "Shehrazade", about: "Rice with a story behind it. Steam basmati, sella and Egyptian grains, brought from the fields of each region with their fragrance and freshness intact.", color: "#14224a", ink: "#ffe3b8", width: 1000, height: 364, href: `${site}/brand/shehrazade/` },
  { slug: "virginia", name: "Virginia", about: "Oils, tuna, vine leaves, pasta and sauces made from natural, wholesome ingredients, and carefully picked by experienced buyers.", color: "#d5e3a4", ink: "#2f3b12", width: 1000, height: 696, href: `${site}/brand/virginia/` },
  { slug: "mubarak", name: "Mubarak", about: "Long-grained, fluffy basmati with full flavor and a vivid aroma. Made for pulaos and biryanis.", color: "#e5b94f", ink: "#411b00", width: 1000, height: 714, href: `${site}/brand/mubarak/` },
  { slug: "al-safwa", name: "Al Safwa", about: "The flavors of the Indian subcontinent. Fine-textured rice for biryani, along with pure cooking oil, tuna flakes and more.", color: "#f8e58c", ink: "#12420a", width: 1000, height: 439, href: `${site}/brand/al-safwa-new/` },
  { slug: "master-chef", name: "Master Chef", about: "French fries made from choice potatoes. Crisp and crunchy on the outside, soft and fluffy on the inside.", color: "#bfe0f2", ink: "#0d3a5c", width: 1000, height: 692, href: `${site}/brand/masterchef/` },
  // The current site has no page or description for Quick Snack yet.
  { slug: "quick-snack", name: "Quick Snack", about: "Snacks from the Foodco family.", color: "#f47a3c", ink: "#3a1500", width: 878, height: 800, href: `${site}/our-portfolio/brands/` },
  { slug: "f-tissues", name: "F Tissues", about: "Quality pulp tissues with more than three decades in the UAE market. Soft and comforting, and strong when wet.", color: "#e3e6ec", ink: "#1c1c22", width: 1000, height: 363, href: `${site}/brand/f-tissues/` },
];
