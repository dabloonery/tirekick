// The phone workbench (site/app/) runs copies of the extension's rule files: they must match their sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PHONE_LIBS } from "../../scripts/phone-sync.mjs";

const root = new URL("../../", import.meta.url);
test("phone workbench: its copies of the rule files match the extension's (deno task phone:sync)", () => {
  for (const [from, to] of PHONE_LIBS) assert.equal(readFileSync(new URL(`site/app/lib/${to}`, root), "utf8"), readFileSync(new URL(from, root), "utf8"), `site/app/lib/${to} differs from ${from}: run deno task phone:sync`);
});
test("phone workbench: no network: nothing in it fetches or loads from elsewhere", () => {
  for (const f of ["index.html", "app.js", "sw.js"]) {
    const s = readFileSync(new URL(`site/app/${f}`, root), "utf8");
    assert.doesNotMatch(s, /XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts\(\s*["']https?:/, f);
    if (f !== "sw.js") assert.doesNotMatch(s, /\bfetch\(/, `${f} fetches`);
    assert.doesNotMatch(s, /<script[^>]+src=["']https?:/, `${f} loads a script from elsewhere`);
  }
  assert.match(readFileSync(new URL("site/app/index.html", root), "utf8"), /http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';[^"]*connect-src 'self'/);
});
