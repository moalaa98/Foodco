// Trims, cleans and compresses the source logos in ../logos into public/brands.
import sharp from "sharp";
const map = {
  shehrazade: "Shehrazade logo.png", virginia: "Virginia logo.png", mubarak: "Mubarak logo.png",
  "al-safwa": "Al Safwa logo.png", "master-chef": "Master chef logo.png",
  "quick-snack": "Qucik snak logo.png", "f-tissues": "F tissues logo.png",
};
await Promise.all(Object.entries(map).map(async ([slug, file]) => {
  const { data, info } = await sharp(`../logos/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let clear = 0, solid = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) {
    let a = data[i * 4 + 3];
    // Drop the faint halo left by background removal, keep anti-aliased edges.
    a = a < 48 ? 0 : Math.min(255, Math.round(((a - 48) / 192) * 255));
    data[i * 4 + 3] = a;
    if (a === 0) clear++; if (a > 250) solid++;
    if (a > 128) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const out = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize({ width: 1000, height: 800, fit: "inside" }).webp({ quality: 90, alphaQuality: 100 }).toFile(`public/brands/${slug}.webp`);
  console.log(slug, `clear ${(100 * clear / (w * h)).toFixed(0)}% solid ${(100 * solid / (w * h)).toFixed(0)}%`, out.width, out.height, out.size);
}));
