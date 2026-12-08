// The toolbar popup stays short (2026-12-08 review): empty sections are left out, each find is one line until you
// press Edit, the newest five show with a link to the rest in a tab, and the workbench totals are a line each.
// Getting started has a seller's step and, where the browser can tell, pinning the icon (2026-11-28 audit item 8).
import { start, EXT, sleep } from "./lib.ts";
const { open, c } = await start();
const ok = (n: string, v: boolean, why = "") => { console.log((v ? "PASS " : "FAIL ") + n + (v ? "" : ": " + why)); if (!v) Deno.exitCode = 1; };
const NOW = Date.now(), DAY = 864e5;
const o = await open(`chrome-extension://${EXT}/options/options.html`);
const popup = async (seed: Record<string, unknown>) => {
  await o.ev(`chrome.storage.local.clear().then(()=>chrome.storage.local.set(${JSON.stringify({ introDone: true, useSoldComps: false, ...seed })}))`);
  const p = await open(`chrome-extension://${EXT}/hub/hub.html?popup`);
  await c.send("Emulation.setDeviceMetricsOverride", { width: 400, height: 600, deviceScaleFactor: 1, mobile: false }, p.sessionId);
  await sleep(1500);
  return p;
};
const shown = (p: any, sel: string) => p.ev(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.offsetParent).length`);

// nothing kept yet
let p = await popup({});
ok("empty: Saved, Worth another look and At a glance are left out", (await shown(p, "#saved")) === 0 && !/At a glance|Worth another look/.test(await p.ev(`document.body.innerText`)), await p.ev(`document.body.innerText.slice(0, 300)`));
const steps = await p.ev(`[...document.querySelectorAll('.hm-steps li')].map((li) => li.querySelector('b').textContent + (li.classList.contains('done') ? ' (done)' : ''))`);
// the pin step is ticked where the browser already shows the icon (it does on GitHub's runner), so only its title counts
ok("a first run points sellers somewhere: pin the icon and Price something to sell", steps.some((t: string) => t.startsWith("Pin Tirekick to your toolbar")) && steps.includes("Price something to sell"), JSON.stringify(steps));
// an opt-in store that's off is offered where you'd search, not only in settings
ok("Craigslist is offered beside the search buttons while it's off", (await p.ev(`document.getElementById('add-cl')?.textContent || ''`)) === "+ Craigslist", await p.ev(`document.querySelector('.sites').innerText`));
await p.ev(`chrome.permissions.request = () => Promise.resolve(false)`);
await p.ev(`document.getElementById('add-cl').click()`); await sleep(500);
ok("…refused: it stays off and says so", (await o.ev(`chrome.storage.local.get('onCraigslist')`)).onCraigslist !== true && /Craigslist stays off/.test(await p.ev(`document.getElementById('answer').innerText`)));
await p.ev(`chrome.permissions.request = () => Promise.resolve(true)`);
await p.ev(`document.getElementById('add-cl').click()`); await sleep(800);
ok("…allowed: it's on, with its own search button and no + button", (await o.ev(`chrome.storage.local.get('onCraigslist')`)).onCraigslist === true && /Search Craigslist/.test(await p.ev(`document.querySelector('.sites').innerText`)) && !(await p.ev(`!!document.getElementById('add-cl')`)), await p.ev(`document.querySelector('.sites').innerText`));
await o.ev(`chrome.storage.local.set({onCraigslist:false})`); await sleep(500);
ok("…turned off in settings: the + button comes back", await p.ev(`!!document.getElementById('add-cl')`));
const tab = await open(`chrome-extension://${EXT}/hub/hub.html`); await sleep(1500);
ok("…the tab still shows them", (await shown(tab, "#saved")) === 1 && /At a glance/.test(await tab.ev(`document.body.innerText`)));
tab.close(); p.close();

// seven finds
const finds: Record<string, unknown> = {};
const names = ["Pentax K1000 with 50mm", "Herman Miller Aeron size B", "Game Boy Advance SP AGS-101", "Canon AE-1 Program", "Weber Spirit II grill", "Bose QC35", "Kindle Paperwhite"];
names.forEach((t, i) => (finds["fr" + i] = { t, a0: NOW - i * DAY, ask: 60 + i * 20, ...([{ st: "bought", paid: 40 }, { st: "listed", paid: 150, lp: 420 }, { st: "sold", paid: 45, out: 120 }][i] || {}) }));
p = await popup({ finds });
ok("finds: the newest five, one line each, with a link to all of them", (await p.ev(`document.querySelectorAll('#bench .find').length`)) === 5 && (await shown(p, "#bench .fx")) === 0 && /All 7 finds/.test(await p.ev(`document.querySelector('.bench-more')?.textContent || ''`)));
ok("a find counts as the seller's step", (await p.ev(`[...document.querySelectorAll('.hm-steps li')].find((li) => /Price something to sell/.test(li.textContent))?.className`)) === "done");
ok("…the totals are a line each", (await p.ev(`document.querySelectorAll('#bench-sum span').length`)) === 3, await p.ev(`document.getElementById('bench-sum').innerText`));
await p.ev(`document.querySelector('#bench button.edit').click()`); await sleep(400);
ok("Edit opens that find's boxes and keeps focus on its button", (await shown(p, "#bench .fx")) === 1 && (await p.ev(`document.activeElement.getAttribute('aria-expanded')`)) === "true");
await p.ev(`document.querySelector('#bench button.edit').click()`); await sleep(400);
ok("…Done folds them again", (await shown(p, "#bench .fx")) === 0);
const full = await open(`chrome-extension://${EXT}/hub/hub.html`); await sleep(1500);
ok("the tab shows every find with its boxes and no Edit", (await full.ev(`document.querySelectorAll('#bench .find').length`)) === 7 && (await shown(full, "#bench .fx")) === 7 && (await full.ev(`document.querySelectorAll('#bench button.edit').length`)) === 0);
c.close();
