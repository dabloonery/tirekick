// The phone workbench (site/app/) runs copies of the extension's rule files: they must match their sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PHONE_LIBS } from "../../scripts/phone-sync.mjs";

const root = new URL("../../", import.meta.url);
test("phone workbench: its copies of the rule files match the extension's (deno task phone:sync)", () => {
  for (const [from, to] of PHONE_LIBS) assert.equal(readFileSync(new URL(`site/app/lib/${to}`, root), "utf8"), readFileSync(new URL(from, root), "utf8"), `site/app/lib/${to} differs from ${from}: run deno task phone:sync`);
});
test("phone workbench: no network but your own AI: only ai.js sends, and only to Anthropic", () => {
  for (const f of ["index.html", "app.js", "sw.js", "ai.js"]) {
    const s = readFileSync(new URL(`site/app/${f}`, root), "utf8");
    assert.doesNotMatch(s, /XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts\(\s*["']https?:/, f);
    if (f === "index.html" || f === "app.js") assert.doesNotMatch(s, /\bfetch\(/, `${f} fetches`);
    assert.doesNotMatch(s, /<script[^>]+src=["']https?:/, `${f} loads a script from elsewhere`);
  }
  const ai = readFileSync(new URL("site/app/ai.js", root), "utf8");
  assert.deepEqual([...ai.matchAll(/https?:\/\/[^\s"'`)]+/g)].map((m) => m[0]), ["https://api.anthropic.com/v1/messages"], "ai.js talks only to the Claude API");
  assert.equal(ai.match(/\bfetch\(/g)?.length, 1, "one fetch in ai.js");
  assert.match(readFileSync(new URL("site/app/index.html", root), "utf8"), /http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';[^"]*connect-src 'self' https:\/\/api\.anthropic\.com;/);
});
