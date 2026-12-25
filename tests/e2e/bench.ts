// One workbench (2026-12-20 tester review): a saved listing's parts and note in the panel's Saved (Reseller) are the ones
// on its find, the record Tirekick's page shows. (Moving an older install's onto it is in tests/unit/shared.test.mjs.)
//   tests/e2e/run.sh bench.ts
import { start, EXT, sleep } from "./lib.ts";
const { open, c } = await start();
let fails = 0;
const ok = (name: string, cond: unknown, why: unknown = "") => {
  if (!cond) fails++;
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ": " + (typeof why === "string" ? why : JSON.stringify(why))}`);
};
const o = await open(`chrome-extension://${EXT}/options/options.html`);
const R = (p: any, js: string) => p.ev(`(()=>{const r=document.getElementById('tirekick-host')?.shadowRoot; if(!r) return 'NO HOST'; ${js}})()`);
const get = async (k: string) => (await o.ev(`chrome.storage.local.get('${k}')`))[k];
const SAVED = { "ebay:111": { t: "Broken Nintendo Switch", u: "https://www.ebay.com/itm/111", img: "", p0: 60, a0: Date.now() - 864e5, p: 52, a: Date.now(), sold: 140, ship: 12, sa: Date.now() } };

await o.ev(`chrome.storage.local.clear()`);
await o.ev(`chrome.storage.local.set(${JSON.stringify({ introDone: true, useSoldComps: false, lens: "project", saved: SAVED })})`);
const p = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
await R(p, `r.querySelector('.tab')?.click(); return 1`);
await sleep(600);
await R(p, `r.querySelector('.nav [data-view=saved]').click(); return 1`);
await sleep(600);
const before = await R(p, `const b = r.querySelector('.srow .bench'); return b && [b.querySelector('.to-bench')?.textContent, !!b.querySelector('.b-parts')]`);
ok("Reseller's Saved: a listing not on the workbench offers Add to workbench, with no parts box of its own", before?.[0] === "Add to workbench" && before[1] === false, before);
await R(p, `r.querySelector('.srow .to-bench').click(); return 1`);
await sleep(800);
const finds = (await get("finds")) || {};
const f = Object.entries(finds).find(([, x]: any) => x.k === "ebay:111") as [string, any] | undefined;
ok("…Add to workbench makes its find, with its price and typical price", f && f[1].ask === 52 && f[1].sold === 140, finds);
const after = await R(p, `const b = r.querySelector('.srow .bench'); return b && [!!b.querySelector('.b-parts'), b.querySelector('.on-bench')?.textContent]`);
ok("…and the panel then shows the parts and note boxes, marked On the workbench", after?.[0] === true && after[1] === "On the workbench", after);
await R(p, `const el = r.querySelector('.srow .b-parts'); el.value = '15'; el.dispatchEvent(new Event('change')); const n = r.querySelector('.srow .b-note'); n.value = 'needs a fan'; n.dispatchEvent(new Event('change')); return 1`);
await sleep(800);
const f2 = ((await get("finds")) || {})[f?.[0] || ""];
const s2 = ((await get("saved")) || {})["ebay:111"];
ok("…parts and a note typed in the panel go on the find, not the saved listing", f2?.parts === 15 && f2?.note === "needs a fan" && !("parts" in (s2 || {})) && !("note" in (s2 || {})), [f2, s2]);
// Tirekick's page edits the same record: the panel follows.
await o.ev(`chrome.storage.local.get('finds').then(({finds}) => { finds['${f?.[0]}'].note = 'fan fixed'; return chrome.storage.local.set({finds}); })`);
await sleep(900);
const shown = await R(p, `return r.querySelector('.srow .b-note')?.value`);
ok("…a change on the workbench shows in the panel", shown === "fan fixed", shown);
await p.close();

console.log(fails ? `${fails} FAILED` : "all passed");
c.close();
