// Builds the site icons from the wheat ear in FoodcoLogo.tsx. Run: node scripts/make-icons.mjs
import fs from "node:fs";
import sharp from "sharp";

const source = fs.readFileSync("src/components/FoodcoLogo.tsx", "utf8");
const path = (name) => source.match(new RegExp(`const ${name} = "([^"]+)"`))[1];
const [top, awn, upper, lower] = ["topGrain", "awn", "upper", "lower"].map(path);
const mirror = path("mirror");
const pair = (d) => `<path d="${d}"/><path d="${d}" transform="${mirror}"/>`;
const ear = `<path d="${top}"/>${pair(awn)}${pair(upper)}${pair(lower)}`;

/** The ear is centred on (171, 263.5) and 479 tall. */
const icon = (view, background = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${171 - view / 2} ${263.5 - view / 2} ${view} ${view}">${background}<g fill="#c19b2e">${ear}</g></svg>`;
const cream = (view) => `<rect x="${171 - view / 2}" y="${263.5 - view / 2}" width="${view}" height="${view}" fill="#fef7e2"/>`;
const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toBuffer();

const tab = icon(490);
fs.writeFileSync("src/app/icon.svg", tab);
fs.writeFileSync("src/app/apple-icon.png", await png(icon(660, cream(660)), 180));

// favicon.ico holding PNG images
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(tab, size)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i], at);
  head.writeUInt8(sizes[i], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(image.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
fs.writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...images]));
