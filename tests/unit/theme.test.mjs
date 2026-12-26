import test from "node:test";
import assert from "node:assert/strict";
import "../helpers/load.mjs";

globalThis.self = globalThis;
globalThis.document ??= { currentScript: null };
await import("../../lib/theme.js");
const T = globalThis.TKTheme;

test("the score tire lights one chevron per 5 points", () => {
  for (const [score, lit] of [[0, 0], [8, 2], [57, 11], [88, 18], [100, 20]]) assert.equal(T.lit(score), lit, `score ${score}`);
  assert.equal(T.lit(140), 20, "never more than the ring holds");
  assert.equal(T.lit(-5), 0);
  assert.equal(T.lit("no score"), 0);
});

test("the score tire has as many chevrons as marks", () => {
  assert.equal((decodeURIComponent(T.TIRE).match(/Z/g) || []).length, T.TREAD_MARKS);
});

test("the scam badge stands out from the panel in both themes", () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const theme of ["dark", "light"]) {
    const p = T.palette[theme];
    assert.ok(ratio(p.badge, p.paper) >= 3, `${theme}: the badge's circle shows on the panel`);
    assert.ok(ratio(p["on-badge"], p.badge) >= 4.5, `${theme}: its "!" can be read`);
  }
});

test("tirekick.app's copy of the score matches the panel's", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../../site/style.css", import.meta.url), "utf8");
  assert.ok(css.includes(T.TIRE), "site/style.css has the same chevrons as lib/theme.js");
  const html = await readFile(new URL("../../site/index.html", import.meta.url), "utf8");
  const shown = [...html.matchAll(/--lit:(\d+)"><span>(\d+)</g)];
  assert.equal(shown.length, 5);
  for (const [, lit, score] of shown) assert.equal(Number(lit), T.lit(score), `score ${score}`);
});
