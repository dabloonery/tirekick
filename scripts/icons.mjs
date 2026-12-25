// Draws the toolbar and store icons (icons/icon16|32|48|128.png) and the phone workbench's (site/app/icon-192|512.png) from lib/theme.js, so a color or
// tread change there can be carried to the icons too. Each size is drawn for its size, not scaled.
// The dabloonery icon family (shared with Sieve and Easement): a tile in the product's color with lightly rounded
// corners (10 on a 96 tile) and the product's symbol centered on it. 128px keeps 16px clear on each side (Chrome Web Store rule); smaller sizes
// fill nearly the whole square. Here: an orange tile with a navy tire (Phosphor's "tire", adapted; T.logoMark uses a
// simpler cut at 16px).
// The panel, the Home page and settings draw the tire without the tile (T.bareMark).
// Needs Playwright and a Chromium (not a dependency of the extension):
//   node scripts/icons.mjs [path to playwright's index.mjs] [path to chromium]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
globalThis.self = globalThis;
await import(pathToFileURL(path.join(ROOT, "lib/theme.js")).href);
const T = self.TKTheme;

const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" width="SIZE" height="SIZE">${body}</svg>`;
// [canvas, tile inset, tile corner radius, tire half-height as a share of the tile] for each size, as drawn on a 96
// tile (37.8 there, 41 for the toolbar's simpler cut).
const SHARE = 37.8 / 96;
const TILE = { 16: [16, 0.5, 1.6, 41 / 96], 32: [32, 1, 3.1, SHARE], 48: [48, 2, 4.6, SHARE], 128: [128, 16, 10, SHARE] };
const tiled = (size) => {
  const [vb, inset, rx, share] = TILE[size], side = vb - 2 * inset, c = vb / 2;
  return svg(vb, `<rect x="${inset}" y="${inset}" width="${side}" height="${side}" rx="${rx}" fill="${T.ORANGE}"/>${T.logoMark(c, side * share, size, T.NAVY, T.ORANGE)}`);
};
const ICON = Object.fromEntries([16, 32, 48, 128].map((s) => [s, tiled(s)]));
// The phone workbench (site/app/): a full orange square, the tire inside the middle 80% so a round or squircle mask
// (Android's maskable icons) never cuts the tire.
const PHONE = Object.fromEntries([192, 512].map((s) => [s, svg(s, `<rect width="${s}" height="${s}" fill="${T.ORANGE}"/>${T.logoMark(s / 2, s * 0.3, s, T.NAVY, T.ORANGE)}`)]));
if (process.argv[2] === "--svg") { // print the SVGs (for drawing them without a browser)
  console.log(JSON.stringify({ ICON, PHONE }));
  process.exit(0);
}

const { chromium } = await import(process.argv[2] || "playwright");
const font = fs.readFileSync(path.join(ROOT, "fonts", T.FONT_FILE)).toString("base64");
const browser = await chromium.launch({ executablePath: process.argv[3] || undefined, args: ["--no-proxy-server"] });
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const size of [16, 32, 48, 128]) {
  await page.setContent(
    `<style>@font-face { font-family:"TK Display"; font-weight:700 800; font-stretch:85%; src:url(data:font/woff2;base64,${font}); } body { margin:0; }</style>${ICON[size].replaceAll("SIZE", size)}`
  );
  await page.evaluate(() => document.fonts.load('800 44px "TK Display"'));
  fs.writeFileSync(path.join(ROOT, "icons", `icon${size}.png`), await page.locator("svg").screenshot({ omitBackground: true }));
  console.log(`icons/icon${size}.png`);
}
for (const size of [192, 512]) {
  await page.setContent(`<style>body { margin:0; }</style>${PHONE[size].replaceAll("SIZE", size)}`);
  fs.writeFileSync(path.join(ROOT, "site", "app", `icon-${size}.png`), await page.locator("svg").screenshot({ omitBackground: true }));
  console.log(`site/app/icon-${size}.png`);
}
await browser.close();
