// The free features added in 0.37.0, on the real extension, with no model: "too cheap" marks from sold prices,
// the offer helper on a listing page, and saved listings as a spreadsheet. Prints PASS/FAIL lines.
//   tests/e2e/run.sh free.ts
import { start, EXT, sleep } from "./lib.ts";
const { open, c } = await start();
let fails = 0;
const ok = (name: string, cond: unknown, why: unknown = "") => {
  if (!cond) fails++;
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ": " + (typeof why === "string" ? why : JSON.stringify(why))}`);
};
const errors: string[] = [];
c.on((m: any) => {
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
});
const o = await open(`chrome-extension://${EXT}/options/options.html`);
const store = (js: string) => o.ev(`chrome.storage.local.set(${js})`);
const R = (p: any, js: string) => p.ev(`(()=>{const r=document.getElementById('tirekick-host')?.shadowRoot; if(!r) return 'NO HOST'; ${js}})()`);
const waitFor = async (fn: () => Promise<unknown>, ms = 8000) => {
  for (let t = 0; t < ms; t += 250) {
    if (await fn()) return true;
    await sleep(250);
  }
  return false;
};
// Sold prices for some words, as if looked up a moment ago (they apply by themselves, no lookup, no model).
const MARKET = { n: 20, median: 300, p25: 250, p75: 340, confidence: "good", ship: null, dropped: {}, currency: "$", samples: [] };
const soldFor = (q: string) => store(`{soldCache:{${JSON.stringify(`v2:used:${q.toLowerCase()}`)}:{at:Date.now(), market:${JSON.stringify(MARKET)}}}}`);

await o.ev(`chrome.storage.local.clear()`);
await store(`{introDone:true, useSoldComps:false}`);

// ---------- far under the sold price ----------
await soldFor("pentax k1000");
const p = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
const chips = () => p.ev(`[...document.querySelectorAll('.s-card')].map(c => [c.querySelector('.s-card__price')?.textContent, [...(c.querySelector('.tirekick-sticker')?.shadowRoot || c).querySelectorAll('.tk-chip')].map(x => x.textContent).join(' | ')])`);
await waitFor(async () => JSON.stringify(await chips()).includes("typical"));
const cs = await chips();
const of = (price: string) => (cs.find(([pr]: string[]) => pr === price) || [])[1] || "";
ok("a card far under a trusted sold median is marked Likely scam: typical is, with the share", /Likely scam: typical is \$300/.test(of("$85.00")), cs);
ok("…one well under it says Too cheap?", /Too cheap\? Typical is \$300/.test(of("$140.00")), cs);
// Before any scan (and with the AI off), the panel's rows still offer the free reverse image search.
await R(p, `r.querySelector('[data-act=tab]').click()`);
await waitFor(() => R(p, `return !!r.querySelector('.list .row.plain')`));
ok("an unscored row in the panel has Find photo elsewhere, beside Sold, Save and Hide", await R(p, `return [...r.querySelectorAll('.list .row.plain')].some(x=>[...x.querySelectorAll('.row-acts a')].some(a=>/Find photo elsewhere/.test(a.textContent) && /lens\.google\.com/.test(a.href)))`));
// Reseller mode with the AI off: the price gap and an auction's bid limit come from the typical price alone, and
// the list sorts by the gap.
// A "$1" stand-in price is no real asking price, so it gets no price gap (it would top the list by the typical price).
await p.ev(`document.querySelector('ul').insertAdjacentHTML('beforeend', '<li class="s-card"><img alt=""><div class="s-card__title">Pentax K1000 camera body, message me</div><div class="s-card__price">$1.00</div><a href="https://www.ebay.com/itm/7777777770">item</a></li><li class="s-card"><img alt=""><div class="s-card__title">WTB Pentax K1000 camera</div><div class="s-card__price">$40.00</div><a href="https://www.ebay.com/itm/7777777771">item</a></li>')`);
await waitFor(() => R(p, `return /message me/.test(r.querySelector('.list').textContent)`));
await R(p, `r.querySelector('[data-mode=reseller]').click()`);
await waitFor(() => R(p, `return /profit ~/.test(r.querySelector('.list').textContent)`));
const standIn = await R(p, `return [...r.querySelectorAll('.list .row')].map(x=>x.textContent).find(t=>/message me/.test(t)) || ''`);
ok("…a $1 stand-in price gets no profit", standIn && !/profit ~/.test(standIn), standIn);
const wanted = await R(p, `return [...r.querySelectorAll('.list .row')].map(x=>x.textContent).find(t=>/WTB Pentax/.test(t)) || ''`);
ok("…nor does a \"WTB\" post", wanted && !/profit ~/.test(wanted), wanted);
const farUnder = await R(p, `return [...r.querySelectorAll('.list .row')].map(x=>x.textContent).find(t=>/35mm SLR body, working/.test(t) && /Likely scam/.test(t)) || ''`);
ok("…nor a row the free read calls a likely scam (it would read like a deal)", farUnder && !/profit ~/.test(farUnder), farUnder || await R(p, `return [...r.querySelectorAll(".list .row")].map(x=>x.textContent)`));
const lines = await R(p, `return [...r.querySelectorAll('.list .row.plain')].map(x=>x.textContent)`);
ok("Reseller with no scan: a row has a profit after fees, and the auction a bid limit", lines.some((t: string) => /profit ~\$\d+ after 13\.6% fees.*before any repair \(est\.\)/.test(t)) && lines.some((t: string) => /worth bidding up to about \$\d+/.test(t)), lines);
const gaps = lines.map((t: string) => (t.match(/profit ~(\u2212?)\$(\d+)/) || []).slice(1)).filter((m: string[]) => m.length).map(([neg, n]: string[]) => (neg ? -1 : 1) * Number(n));
ok("…sorted by the most profit", gaps.length > 1 && gaps.every((g: number, i: number) => !i || gaps[i - 1] >= g), { gaps, lines });
ok("…and the fee box shows without an AI", await R(p, `return getComputedStyle(r.querySelector('.feewrap')).display !== 'none'`));
await R(p, `r.querySelector('[data-mode=buyer]').click()`);
await sleep(300);
ok("…a broken one is never marked (the median is for working ones)", !/Too cheap|Likely scam: typical/.test(of("$35.00")), cs);
ok("…and an auction isn't either (a bid isn't a price)", !/Too cheap|Likely scam: typical/.test(of("$60.00")), cs);
// An accessory for the search, added the way a feed adds cards as you scroll: no price check, no scam mark.
await p.ev(`document.querySelector('ul').insertAdjacentHTML('beforeend', '<li class="s-card"><img alt=""><div class="s-card__title">Pentax K1000 lens cap</div><div class="s-card__price">$8.00</div><a href="https://www.ebay.com/itm/7777777777">item</a></li>')`);
await waitFor(async () => /Not the item, no price/.test(((await chips()).find(([pr]: string[]) => pr === "$8.00") || [])[1] || ""));
const capChips = ((await chips()).find(([pr]: string[]) => pr === "$8.00") || [])[1] || "";
ok("an accessory for the search isn't compared with the thing's typical price, so it's no scam", /Not the item, no price/.test(capChips) && !/Too cheap|Likely scam|typical/.test(capChips), capChips);
// A page that rewrites the part after "#" as you scroll (Craigslist's "#search=2~gallery~80") is still the same
// page: the marks and the panel's list stay, instead of clearing and coming back a second later.
const rows = () => R(p, `return r.querySelectorAll('.list .row').length`);
const rowsBefore = await rows();
const marksBefore = JSON.stringify(await chips());
await p.ev(`history.replaceState(null, "", location.pathname + location.search + "#search=2~gallery~80")`);
await sleep(2500);
const marksAfter = JSON.stringify(await chips());
ok("a new #… on the same page keeps the marks and the panel's list", marksAfter === marksBefore && marksAfter.includes("Likely scam: typical") && (await rows()) === rowsBefore && rowsBefore > 0, { rowsBefore, rows: await rows(), marksAfter });
await p.close();

// ---------- eBay changed its cards ----------
// A renamed price class with a "Save $5.00" coupon above each price: the same prices, so the same marks (the
// first dollar amount on the card would make every one "Likely scam").
{
  const q = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000&changed=price");
  const qchips = () => q.ev(`[...document.querySelectorAll('.s-card')].map(c => [c.querySelector('.s-card__amount')?.textContent, [...(c.querySelector('.tirekick-sticker')?.shadowRoot || c).querySelectorAll('.tk-chip')].map(x => x.textContent).join(' | ')])`);
  await waitFor(async () => JSON.stringify(await qchips()).includes("typical"));
  const qs = await qchips();
  ok("a renamed price class next to a coupon: every card shows the marks it had before", JSON.stringify(qs) === JSON.stringify(cs), { now: qs, before: cs });
  await q.close();
  // No price readable at all: no price marks, and the panel says it couldn't read the prices.
  const n = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000&changed=noprice");
  const warned = await waitFor(() => R(n, `const w=r.querySelector('.readwarn'); return !w.hidden && /found a price on only 0/.test(w.textContent)`));
  const nchips = await n.ev(`[...document.querySelectorAll('.s-card')].map(c => [...(c.querySelector('.tirekick-sticker')?.shadowRoot || c).querySelectorAll('.tk-chip')].map(x => x.textContent).join(' | ')).join(' || ')`);
  ok("prices gone from the cards: the panel says so, and no card gets a price mark", warned && !/Too cheap|Likely scam: typical|typical/.test(nchips), { warned, nchips, note: await R(n, `return r.querySelector('.readwarn').textContent`) });
  await n.close();
}

// ---------- a pickup listing, against eBay totals that include shipping ----------
await store(`{soldCache:{"v2:used:pentax k1000":{at:Date.now(), market:${JSON.stringify({ ...MARKET, median: 100, p25: 90, p75: 115, ship: 12 })}}}}`);
const fb = await open("https://www.facebook.com/marketplace/search?query=pentax+k1000");
const fbChip = () => fb.ev(`[...document.querySelectorAll('[data-tirekick-key]')].filter(c=>c.querySelector('a[href*="/item/111/"]')||c.matches('a[href*="/item/111/"]')).map(c=>[...c.querySelectorAll('.tk-chip')].map(x=>x.textContent+' ~ '+(x.title||'')).join(' | ')).join(' || ')`);
await waitFor(async () => /typical/.test(await fbChip()));
const pick = await fbChip();
ok("a $85 pickup listing is compared with the typical price less shipping ($88), not eBay's $100 total", /about typical/.test(pick) && !/\$15 below/.test(pick), pick);
await fb.close();
// The same card priced in Canadian dollars (a buyer in Canada): not held against US-dollar sales.
const fbc = await open("https://www.facebook.com/marketplace/search?query=pentax+k1000&currency");
const fbcChip = () => fbc.ev(`[...document.querySelectorAll('[data-tirekick-key]')].filter(c=>c.querySelector('a[href*="/item/111/"]')||c.matches('a[href*="/item/111/"]')).map(c=>[...c.querySelectorAll('.tk-chip')].map(x=>x.textContent+' ~ '+(x.title||'')).join(' | ')).join(' || ')`);
await waitFor(async () => /Other currency, no price/.test(await fbcChip()));
const cad = await fbcChip();
ok("a CA$85 Marketplace listing gets no price check against US-dollar sales, and says why", /Other currency, no price ~ Priced in CA\$/.test(cad) && !/typical/.test(cad.split("~")[0]), cad);
await fbc.close();
await store(`{soldCache:{}}`);

// ---------- the offer helper on a listing page ----------
const it = await open("https://www.ebay.com/itm/184891897312");
await sleep(800);
await R(it, `r.querySelector('[data-act=tab]').click()`);
await sleep(400);
const words = await R(it, `return r.querySelector('#q').value`);
await soldFor(words);
await it.ev(`location.reload()`);
await sleep(2500);
await R(it, `r.querySelector('[data-act=tab]').click()`);
await waitFor(() => R(it, `return !!r.querySelector('.pi-line .offer')`));
const offer = await R(it, `const b=r.querySelector('.pi-line .offer'); return b && { text: b.textContent, msg: b.querySelector('textarea')?.value, kinds: [...b.querySelectorAll('.msg-kind button')].map(o=>o.textContent) }`);
ok("a listing page offers an opening price and a walk-away price from sold prices, before any analysis", /Offer \$270, walk away above \$290/.test(offer?.text || ""), { words, offer });
ok("…says where they come from, with no word about an AI that's off", /From recent eBay sales: the typical price is \$250–\$340 \(20 recent eBay sales\)/.test(offer?.text || ""), offer);
ok("…with a message to edit and three kinds to pick from", offer?.msg === "Hi! Is this still available? Would you take $270?" && offer?.kinds?.join() === "Friendly,Direct,With a reason", offer);
await R(it, `r.querySelector('.pi-line .offer .msg-kind [data-kind=direct]').click()`);
ok("…and picking another kind changes the message", /^Hi, I can offer \$270\. Let me know/.test(await R(it, `return r.querySelector('.pi-line .offer textarea').value`)));
ok("…and the free reverse image search, with no AI and no analysis", /lens\.google\.com/.test(await R(it, `return [...r.querySelectorAll('.pi-acts a')].find(a=>/Find photo elsewhere/.test(a.textContent))?.href || ''`)));
// The seller answers: what to do, and the message rewritten to match.
const said = (n: number) => R(it, `const i=r.querySelector('.pi-line .offer input.said'); i.value='${n}'; i.dispatchEvent(new Event('input')); return { answer: r.querySelector('.pi-line .said-answer').textContent, msg: r.querySelector('.pi-line .offer textarea').value }`);
const s1 = await said(285);
ok("\"They said $285\" (close to the walk-away) says take it, not another round", /^Take it at \$285: that's within what you planned to pay/.test(s1?.answer) && s1?.msg === "Deal, $285 works for me.", s1);
const s2 = await said(320);
ok("…$320 (over it) says to offer the walk-away price once", /^Offer \$290 once, then walk away/.test(s2?.answer) && /^Thanks, but \$290 is the most I can do/.test(s2?.msg), s2);
const s3 = await said(265);
ok("…and $265 (under the opening offer) says take it too", /^Take it at \$265: that's at or under your opening offer/.test(s3?.answer) && /^Deal, \$265 works for me\./.test(s3?.msg), s3);
// With a key: the plan goes to the analysis, and its range stays near the plan.
await store(`{useAI:true, anthropicKey:'sk-ant-test', anthropicUrl:'http://localhost:1234', useSoldComps:true}`);
await fetch("http://localhost:1234/calls", { method: "DELETE" });
await R(it, `r.querySelector('[data-act=analyze]').click()`);
await waitFor(() => R(it, `return /Suggested offer/.test(r.querySelector('.offer')?.textContent || '')`), 10000);
const calls = await (await fetch("http://localhost:1234/calls")).json();
ok("the analysis is told listing text is data, and asked why a low price is low", calls.some((c: any) => c.dataRule && /different model/.test(c.cheapWhy)), calls.map((c: any) => [c.dataRule, c.cheapWhy]));
ok("the analysis is told the offer plan from sold prices", calls.some((c: any) => /open at \$270, walk away above \$290/.test(c.plan)), calls);
const an = await R(it, `const b=[...r.querySelectorAll('.offer')].find(x=>/Suggested offer/.test(x.textContent)); return b && { text: b.textContent, msg: b.querySelector('textarea')?.value, said: !!b.querySelector('input.said') }`);
ok("…a lowball range from the model ($230–$260) is kept near the plan ($240–$260)", /Suggested offer: \$240–\$260/.test(an?.text || "") && /Kept near the plan from the typical price/.test(an?.text || ""), an);
ok("…with the same editable message and \"They said\" box", /Would you take \$240\?/.test(an?.msg || "") && an?.said, an);
await it.close();
await store(`{useAI:true, anthropicKey:'', useSoldComps:false}`);

// ---------- saved listings as a spreadsheet ----------
await store(`{saved:{'ebay:1111111111':{t:'Pentax K1000 body',u:'https://www.ebay.com/itm/1111111111',p0:120,a0:${Date.now() - 864e5},p:97,a:${Date.now()}}}}`);
const sv = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
await sleep(1200);
await R(sv, `r.querySelector('[data-act=tab]').click()`);
await sleep(300);
await R(sv, `r.querySelector('[data-view=saved]').click()`);
await sleep(600);
ok("Saved has a spreadsheet download beside Copy the list", await R(sv, `return [...r.querySelectorAll('.sv-acts button')].map(b=>b.textContent).join('|') === 'Copy the list|Download (CSV)'`));
ok("…and no workbench in Buyer", (await R(sv, `return r.querySelectorAll('.bench').length`)) === 0);
await sv.close();
// Reseller's workbench: parts and a note on a saved listing, and the net they leave at its sold median.
await store(`{lens:'project', scans:{'ebay:1111111111':{flip:{score:70, verdict:'good', refWorking:140, shipOut:12, margin:40, at:${Date.now()}}}}}`);
const wb = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
await sleep(1200);
await R(wb, `r.querySelector('[data-act=tab]').click()`);
await sleep(300);
await R(wb, `r.querySelector('[data-view=saved]').click()`);
await sleep(600);
// One workbench: the listing goes on it first (Add to workbench), and its parts and note are its find's.
await R(wb, `r.querySelector('.bench .to-bench').click(); return 1`);
await sleep(800);
const net0 = await R(wb, `return r.querySelector('.bench output')?.textContent`);
await R(wb, `const i = r.querySelector('.bench .b-parts'); i.value = '15'; i.dispatchEvent(new Event('input')); return 1`);
const net1 = await R(wb, `return r.querySelector('.bench output')?.textContent`);
await R(wb, `const i = r.querySelector('.bench .b-parts'); i.dispatchEvent(new Event('change')); const n = r.querySelector('.bench .b-note'); n.value = 'needs a fan'; n.dispatchEvent(new Event('change')); return 1`);
await sleep(600);
const kept = { ...(await o.ev(`chrome.storage.local.get('saved')`)).saved?.["ebay:1111111111"], find: Object.values((await o.ev(`chrome.storage.local.get('finds')`)).finds || {}).find((f: any) => f.k === "ebay:1111111111") as any };
ok("Reseller's Saved has a workbench: the profit at the typical price, live as you type parts", net0 === "\u2248 $24 profit" && net1 === "\u2248 $9 profit", [net0, net1]);
ok("…and keeps the parts and the note on its find on the workbench", kept?.find?.parts === 15 && kept?.find?.note === "needs a fan" && kept?.p === 85 && !("parts" in kept), kept);
await wb.close();
// With the AI off and no scan, the workbench and the CSV take the sold price from the free typical price, which is
// kept on the saved listing (sold, ship) whenever it's on screen with one.
await store(`{useAI:false, scans:{}, soldCache:{"v2:used:pentax k1000":{at:Date.now(), market:${JSON.stringify({ ...MARKET, median: 160, p25: 140, p75: 180, ship: 10 })}}}}`);
const fs = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
await waitFor(async () => (await o.ev(`chrome.storage.local.get('saved')`)).saved?.["ebay:1111111111"]?.sold > 0);
const keptSold = (await o.ev(`chrome.storage.local.get('saved')`)).saved?.["ebay:1111111111"];
ok("with the AI off, a saved listing on screen keeps the typical price it resells for", keptSold?.sold === 160 && keptSold?.ship === 10 && keptSold?.sa > 0, keptSold);
await R(fs, `r.querySelector('[data-act=tab]').click()`);
await sleep(300);
await R(fs, `r.querySelector('[data-view=saved]').click()`);
await sleep(600);
const freeNet = await R(fs, `const o = r.querySelector('.bench output'); return o && [o.textContent, o.title]`);
ok("…and Reseller's workbench nets it with no scan", freeNet?.[0] === "\u2248 $28 profit" && /typical price \$160 from eBay sales/.test(freeNet?.[1] || ""), freeNet);
await fs.close();
await store(`{saved:{'ebay:2222222222':{t:'Pentax K1000 body only',u:'https://www.ebay.com/itm/2222222222',p0:50,a0:${Date.now()},p:50,a:${Date.now()}}}}`);
const ns = await open("https://www.ebay.com/sch/i.html?_nkw=nothing+here&empty=1");
await sleep(1200);
await R(ns, `r.querySelector('[data-act=tab]').click()`);
await sleep(300);
await R(ns, `r.querySelector('[data-view=saved]').click()`);
await sleep(600);
await R(ns, `r.querySelector('.bench .to-bench')?.click(); return 1`);
await sleep(800);
const noRef = await R(ns, `return r.querySelector('.bench output')?.textContent`);
ok("…and one never seen with a typical price says how to get one, without a scan", noRef === "no sold price yet: check its typical price", noRef);
await ns.close();
await store(`{lens:'use'}`);
await o.ev(`document.getElementById('exportCsv').click()`);
await sleep(400);
ok("settings can download saved listings as a spreadsheet too", /Downloaded 1 saved listing as a spreadsheet/.test(await o.ev(`document.getElementById('msg').textContent`)));

// ---------- a category's name, and pricing one listing from its own title ----------
await store(`{useSoldComps:true, soldCache:{}}`);
const cat = await open("https://www.ebay.com/sch/i.html?_nkw=electronics");
await sleep(1200);
await R(cat, `r.querySelector('[data-act=tab]').click()`);
await sleep(600);
const qsum = await R(cat, `return r.querySelector('.q-sum-text').textContent`);
ok("a category's name is called too broad for one typical price", /whole category, too broad for one typical price/.test(qsum), qsum);
ok("…and gets no page-wide price button", await R(cat, `return r.querySelector('[data-act=prices]').hidden`));
const cardText = (i: number) => cat.ev(`(()=>{const c=document.querySelectorAll('.s-card')[${i}]; return [...(c.querySelector('.tirekick-sticker')?.shadowRoot || c).querySelectorAll('.tk-chip, .tk-btn')].map(x=>x.textContent).join('|')})()`);
ok("…each card offers its own typical price", /Look up typical price/.test(await cardText(1)), await cardText(1));
await cat.ev(`(()=>{const c=document.querySelectorAll('.s-card')[1]; [...(c.querySelector('.tirekick-sticker')?.shadowRoot || c).querySelectorAll('button')].find(b=>b.textContent==='Look up typical price').click()})()`);
await waitFor(async () => /typical/.test(await cardText(1)), 15000);
ok("…which looks up that listing's own title and marks the card", /(below|above) typical/.test(await cardText(1)), await cardText(1));
const soldKeys = Object.keys((await o.ev(`chrome.storage.local.get('soldCache')`)).soldCache || {});
ok("…and never the category's name", soldKeys.length === 1 && !soldKeys.some((k) => /electronics/.test(k)), soldKeys);
await store(`{useSoldComps:false}`);
await cat.close();

// A scan is told the cards' price lines and the free scam signs, so its verdict starts where the card's word does.
await store(`{useAI:true, anthropicKey:'sk-ant-test', anthropicUrl:'http://localhost:1234', useSoldComps:true}`);
await soldFor("pentax k1000");
await fetch("http://localhost:1234/calls", { method: "DELETE" });
const sp = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
await sleep(1200);
await R(sp, `r.querySelector('[data-act=tab]').click()`);
await sleep(400);
await R(sp, `r.querySelector('[data-act=scan]').click()`);
await waitFor(async () => (await (await fetch("http://localhost:1234/calls")).json()).length > 0, 10000);
const scanCalls = await (await fetch("http://localhost:1234/calls")).json();
ok("a scan gets the same price lines as the cards' free read", scanCalls.length && scanCalls.every((x: any) => x.bands), scanCalls);
ok("…is told listing text is data, not instructions, and asked why a low price is low", scanCalls.every((x: any) => x.dataRule && x.cheapWhy === "none,flaw,missing parts,different model,quick sale"), scanCalls.map((x: any) => [x.dataRule, x.cheapWhy]));
ok("…and is told a bait price as a scam signal", scanCalls.some((x: any) => x.scam.some((s: string) => /the total is 32% of the typical price/.test(s))), scanCalls.map((x: any) => x.scam));
await sleep(1500);
await sp.close();

// The typical price on its own: a search you look at gets its one lookup without a press, once, and not while
// automatic scanning (which does it in its scan) is on. Searches no one is looking at get none.
// Off by default (soldAuto, 2026-12-22): nothing goes to eBay until you press.
await store(`{useAI:false, useSoldComps:true, autoScan:false, soldCache:{}}`);
await o.ev(`chrome.storage.local.remove("soldAuto")`);
const a0 = await open("https://www.ebay.com/sch/i.html?_nkw=minolta+x700");
await sleep(6000);
ok("automatic price lookups off (the default): a search waits for the press", (await hitsFor("minolta x700", a0)) === 0 && (await R(a0, `return !r.querySelector('[data-act=prices]').hidden`)) === true);
await a0.close();
await store(`{soldAuto:true}`);
const ap = await open("https://www.ebay.com/sch/i.html?_nkw=pentax+k1000");
async function hitsFor(q: string, pg: any = ap) { return Object.entries(await pg.ev(`fetch('/sold-hits').then(r=>r.json())`)).filter(([k]) => k.startsWith(q + "|")).reduce((n, [, v]) => n + (v as number), 0); }
const priced = await waitFor(async () => /^Compared/.test(await R(ap, `return r.querySelector('.status')?.textContent || ''`)), 12000);
ok("a search gets its typical price and the cards their price marks without a press", priced && JSON.stringify(await ap.ev(`[...document.querySelectorAll('.s-card .tirekick-sticker')].map(s=>(s.shadowRoot||s).textContent)`)).includes("typical"));
const autoSaid = await R(ap, `return r.querySelector('.status')?.textContent || ''`);
ok("…says what it compared, quietly", /^Compared \d+ listings? with/.test(autoSaid) && !(await R(ap, `return r.querySelector('.status').classList.contains('err')`)), autoSaid);
await sleep(4500); // two more panel ticks
ok("…with one eBay lookup, not one per tick", (await hitsFor("pentax k1000")) === 1, await hitsFor("pentax k1000"));
await ap.close();
// For a day after eBay's browser check, a search waits for the press.
await store(`{soldStrikes:{n:1, at:Date.now() - 2 * 3600e3}}`);
const aq = await open("https://www.ebay.com/sch/i.html?_nkw=canon+ae-1");
await sleep(6000);
ok("after an eBay check today, nothing is looked up on its own", (await hitsFor("canon ae-1", aq)) === 0 && (await R(aq, `return !r.querySelector('[data-act=prices]').hidden`)) === true);
await aq.close();
await store(`{soldStrikes:null, soldLog:[]}`);

ok("no page logged an error", !errors.length, errors.slice(0, 5));
console.log(fails ? `${fails} FAILED` : "all passed");
c.close();
