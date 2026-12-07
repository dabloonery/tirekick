// The stores' sell forms: the panel knows them as a seller's page (pageType "sell"), runs none of the buyer's tools
// there, and its button opens Tirekick's page on Sell something with the title typed on the form.
//   tests/e2e/run.sh sell.ts
import { start, EXT, sleep } from "./lib.ts";
const { open, c } = await start();
const ok = (name: string, cond: boolean, why: unknown = "") => { console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ": " + JSON.stringify(why)}`); if (!cond) Deno.exitCode = 1; };
const o = await open(`chrome-extension://${EXT}/options/options.html`);
await o.ev(`chrome.storage.local.set({introDone:true})`);
const sh = (p: any, js: string) => p.ev(`(()=>{const r=document.getElementById('tirekick-host')?.shadowRoot; if(!r) return 'NO HOST'; ${js}})()`);
const look = (p: any) => sh(p, `const w=r.querySelector('.wrap'); const vis=(s)=>{const e=r.querySelector(s); return !!e && getComputedStyle(e).display!=='none' && !e.hidden};
  return { page: w.dataset.page, note: vis('.sell-note'), scan: vis('[data-act=scan]'), list: vis('.list') }`);

for (const [name, url] of [["Marketplace", "https://www.facebook.com/marketplace/create/item"], ["eBay", "https://www.ebay.com/lstng?draftId=1&mode=AddItem"]]) {
  const p = await open(url); await sleep(1500);
  await sh(p, `r.querySelector('[data-act=tab]')?.click()`); await sleep(400);
  const s = await look(p);
  ok(`${name}'s sell form: the seller's note, no Scan or listings`, s.page === "sell" && s.note && !s.scan && !s.list, s);
  ok(`${name}'s sell form: no tags or marks put on the form`, (await p.ev(`document.querySelectorAll('.tirekick-sticker,.tirekick-marks,[data-tirekick-key]').length`)) === 0);
  await p.close();
}

// The button: Tirekick's page opens on Sell something with the form's title and prices it.
const p = await open("https://www.ebay.com/lstng?draftId=1&mode=AddItem"); await sleep(1500);
await sh(p, `r.querySelector('[data-act=tab]')?.click()`); await sleep(300);
await sh(p, `r.querySelector('[data-act=sell-price]').click()`); await sleep(3500);
const { targetInfos } = await c.send("Target.getTargets", {});
const hub = targetInfos.find((t: any) => t.type === "page" && t.url.includes("/hub/hub.html?sell="));
ok("the button opens Tirekick's page on Sell something with the title", !!hub && hub.url.includes("sell=Pentax%20K1000"), targetInfos.map((t: any) => t.url));
if (hub) {
  const { sessionId } = await c.send("Target.attachToTarget", { targetId: hub.targetId, flatten: true });
  const r = await c.send("Runtime.evaluate", { expression: `({ q: document.getElementById('sell-q').value, out: document.getElementById('sell-out').textContent })`, returnByValue: true }, sessionId);
  const v = r.result.value;
  ok("…and prices it from eBay sales", v.q === "Pentax K1000 35mm SLR film camera" && /List at/.test(v.out), v);
}
c.close();
