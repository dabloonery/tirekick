// What the 0.23 branch's tests checked, on the real extension: modes, Home and the toolbar number, which
// model does what, budget and billing, safe links and restores, settings, the sold-price route from
// Facebook, and that no page logs an error. Prints PASS/FAIL lines.
//   tests/e2e/run.sh features.ts
import { start, EXT, sleep } from "./lib.ts";
const { open, c } = await start();
const API = "http://localhost:1234";
let fails = 0;
const ok = (name: string, cond: unknown, why: unknown = "") => {
  if (!cond) fails++;
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ": " + (typeof why === "string" ? why : JSON.stringify(why))}`);
};
// Errors from any page or the worker: exceptions, and console.error.
const errors: string[] = [];
c.on((m: any) => {
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a: any) => a.value ?? a.description).join(" "));
});
// The background worker's errors too.
{
  const { targetInfos } = await c.send("Target.getTargets");
  const sw = targetInfos.find((t: any) => t.type === "service_worker" && t.url.includes(EXT));
  if (sw) {
    const { sessionId } = await c.send("Target.attachToTarget", { targetId: sw.targetId, flatten: true });
    await c.send("Runtime.enable", {}, sessionId);
  } else errors.push("no service worker found");
}
const o = await open(`chrome-extension://${EXT}/options/options.html`);
const store = (js: string) => o.ev(`chrome.storage.local.set(${js})`);
const get = (k: string) => o.ev(`chrome.storage.local.get(${JSON.stringify(k)}).then(v=>v[${JSON.stringify(k)}])`);
const R = (p: any, js: string) => p.ev(`(()=>{const r=document.getElementById('tirekick-host')?.shadowRoot; if(!r) return 'NO HOST'; ${js}})()`);
const calls = async () => (await fetch(`${API}/calls`)).json();
const clearCalls = () => fetch(`${API}/calls`, { method: "DELETE" });
const closeAll = async (re: RegExp) => {
  const { targetInfos } = await c.send("Target.getTargets");
  for (const t of targetInfos) if (t.type === "page" && re.test(t.url)) await c.send("Target.closeTarget", { targetId: t.targetId }).catch(() => {});
};
const BASE = `{useAI:true, anthropicKey:'sk-ant-test', anthropicUrl:'${API}', useSoldComps:false, introDone:true}`;
const reset = async (extra = "{}") => {
  await closeAll(/www\.(ebay|facebook)\.com/); // open tabs save scores a moment later; they'd refill what's cleared
  await sleep(600);
  await o.ev(`chrome.storage.local.clear()`);
  await store(BASE);
  await store(extra);
};
const SEARCH = "https://www.ebay.com/sch/i.html?_nkw=pentax+k1000";
const openPanel = async (url: string) => {
  const p = await open(url);
  await sleep(1200);
  await R(p, `r.querySelector('[data-act=tab]').click()`);
  await sleep(400);
  return p;
};
const scan = async (p: any) => {
  await R(p, `r.querySelector('[data-act=scan]').click()`);
  for (let i = 0; i < 30 && (await R(p, `return r.querySelector('[data-act=scan]').disabled`)); i++) await sleep(200);
  await sleep(300);
  return R(p, `return r.querySelector('.statusrow .status').textContent`);
};

// ---------- defaults ----------
await sleep(500);
const fresh = await o.ev(`chrome.storage.local.get(['feePct','anthropicScanModel','batchSize'])`);
const given = (await o.ev(`chrome.runtime.sendMessage({type:'getSettings'})`)).data;
ok("defaults aren't copied into storage, and pages still get them", !Object.keys(fresh).length && given.feePct === 13.6 && given.anthropicScanModel === "claude-haiku-5-5" && given.batchSize === 10, { fresh, feePct: given.feePct });

// ---------- which model does what ----------
await reset();
await clearCalls();
let p = await openPanel(SEARCH);
await scan(p);
let cs = await calls();
ok("scans use Haiku 5.5 by default, with effort", cs.length && cs.every((x: any) => x.model === "claude-haiku-5-5" && x.effort === "low"), cs);
ok("Haiku gets no server-side fallback", cs.every((x: any) => !x.fallbacks), cs);
// The mock answers "fair" at 60 and "good" at 76, outside those verdicts' ranges: the number follows the word.
const tags = await R(p, `return [...r.querySelectorAll('.list .row .tag')].map(t=>[t.dataset.v, +t.querySelector('span').textContent])`);
const BANDS: Record<string, number[]> = { great: [75, 100], good: [60, 74], fair: [45, 59], pass: [0, 44], suspicious: [0, 30] };
ok("every score sits inside its verdict's range (a Fair price is never 60, a Great deal never 55)", tags.length === 6 && tags.every(([v, n]: [string, number]) => n >= BANDS[v][0] && n <= BANDS[v][1]), tags);
await clearCalls();
let it = await openPanel("https://www.ebay.com/itm/184891897312");
await sleep(1200);
await R(it, `r.querySelector('[data-act=analyze]').click()`);
await sleep(2500);
cs = await calls();
ok("analyzing a listing uses the main model (Sonnet 5.5), with its fallback", cs.length === 1 && cs[0].model === "claude-sonnet-5-5" && cs[0].fallbacks === "default", cs);
await closeAll(/www\.ebay\.com/);
await sleep(500);
await store(`{anthropicScanModel:'', scoreCache:{}, scans:{}}`);
await clearCalls();
p = await openPanel(SEARCH);
await scan(p);
cs = await calls();
ok('"the same as above" scans with the main model', cs.length && cs.every((x: any) => x.model === "claude-sonnet-5-5"), cs);
await closeAll(/www\.ebay\.com/); // an open tab saves its scores a moment later, which would bring them straight back
await sleep(500);
await store(`{anthropicModel:'claude-haiku-4-5', scoreCache:{}, scans:{}}`);
await clearCalls();
p = await openPanel(SEARCH);
await scan(p);
cs = await calls();
ok("Haiku 4.5 is sent no effort (it would refuse it)", cs.length && cs.every((x: any) => x.effort === undefined), { cs, status: await R(p, `return r.querySelector('.statusrow .status').textContent`), tags: await p.ev(`document.querySelectorAll('.tirekick-sticker').length`) });
const ps = (await o.ev(`chrome.runtime.sendMessage({type:'getSettings'})`)).data;
ok("pages are told which model scans, and never get an API key", ps.scanModel === "claude-haiku-4-5" && !("anthropicKey" in ps) && !("oaiKey" in ps) && ps.hasKey === true, ps.scanModel);

// ---------- money ----------
await reset(`{useAI:true, anthropicKey:'cutoff'}`);
p = await openPanel(SEARCH);
let st = await scan(p);
const spent = (await get("usage"))?.days?.[new Date().toLocaleDateString("en-CA")]?.usd || 0;
ok("a cut-off reply says so and is still counted in spend", /cut off/i.test(st) && spent > 0, { st, spent });
await reset(`{monthlyBudget:0.01, usage:{days:{'${new Date().toLocaleDateString("en-CA")}':{usd:0.02,calls:3,models:{}}}}}`);
p = await openPanel(SEARCH);
st = await scan(p);
ok("paid AI stops once the monthly budget is used", /budget/i.test(st), st);

// ---------- Buyer and Reseller ----------
await reset();
p = await openPanel(SEARCH);
const mode = () => R(p, `return r.querySelector('button[data-mode][aria-checked=true]')?.dataset.mode`);
const feeShown = () => R(p, `return getComputedStyle(r.querySelector('.feewrap')).display !== 'none'`);
const marginOffered = () => R(p, `return !r.querySelector('.sort option[value=margin]').disabled`);
ok("starts in Buyer mode, without the Reseller's fee box or margin sort", (await mode()) === "buyer" && !(await feeShown()) && !(await marginOffered()));
await R(p, `r.querySelector('[data-mode=reseller]').click()`);
await sleep(300);
ok("Reseller brings the fee box, the margin sort (first) and its own wants hint", (await feeShown()) && (await marginOffered()) && (await R(p, `return r.querySelector('.sort').value`)) === "margin" && /fault/.test(await R(p, `return r.querySelector('#want').placeholder`)));
await R(p, `const w=r.querySelector('#want'); w.value='common fault'; w.dispatchEvent(new Event('change')); const s=r.querySelector('.sort'); s.value='price'; s.dispatchEvent(new Event('change'))`);
await R(p, `r.querySelector('[data-mode=buyer]').click()`);
await sleep(300);
const buyerSide = await R(p, `return [r.querySelector('#want').value, r.querySelector('.sort').value].join('|')`);
await R(p, `r.querySelector('[data-mode=reseller]').click()`);
await sleep(300);
const resellerSide = await R(p, `return [r.querySelector('#want').value, r.querySelector('.sort').value].join('|')`);
ok("each mode keeps its own sort and wants", buyerSide === "|score" && resellerSide === "common fault|price", { buyerSide, resellerSide });
await sleep(400);
p = await openPanel(SEARCH);
ok("the mode and its settings are still there after a reload", (await mode()) === "reseller" && (await R(p, `return r.querySelector('#want').value + '|' + r.querySelector('.sort').value`)) === "common fault|price");
await R(p, `const f=r.querySelector('#fee'); f.value='99'; f.dispatchEvent(new Event('change'))`);
await sleep(300);
ok("selling fees are the settings page's number, kept within limits", (await R(p, `return r.querySelector('#fee').value`)) === "50" && (await get("feePct")) === 50);
await reset(`{lens:'project', sortMode:'price', skipMode:'hide', want:'parts easy'}`);
p = await openPanel(SEARCH);
ok("settings from before there were modes go to the mode that was in use (not the old wants: they applied to every search)", (await mode()) === "reseller" && (await R(p, `return [r.querySelector('#want').value, r.querySelector('.sort').value, r.querySelector('[data-skip][aria-checked=true]').dataset.skip].join('|')`)) === "|price|hide");

// "What I want" belongs to its search; a listing opened from it in the same tab gets it
await reset();
p = await openPanel(SEARCH);
await R(p, `const w=r.querySelector('#want'); w.value='with lens'; w.dispatchEvent(new Event('change'))`);
await sleep(300);
let other = await openPanel("https://www.ebay.com/sch/i.html?_nkw=game+boy");
ok("another search starts without the first one's wants", (await R(other, `return r.querySelector('#want').value`)) === "");
await other.close();
p = await openPanel(SEARCH);
ok("the first search still has its own", (await R(p, `return r.querySelector('#want').value`)) === "with lens");
await p.ev(`location.href = "https://www.ebay.com/itm/184891897312"`);
await sleep(2500);
ok("a listing opened from that search in the same tab gets its wants", (await R(p, `return r.querySelector('#want').value`)) === "with lens");

// ---------- searches, marks and Saved ----------
await reset();
p = await openPanel(SEARCH);
ok("a search has a Search ideas button", (await R(p, `const b=r.querySelector('[data-act=ideas]'); return !b.hidden && b.textContent==='Search ideas'`)));
it = await openPanel("https://www.ebay.com/itm/184891897312");
await sleep(1200);
ok("a listing page doesn't", await R(it, `return r.querySelector('[data-act=ideas]').hidden`));
await scan(p);
await R(p, `[...r.querySelector('.list .row').querySelectorAll('button')].find(b=>b.textContent==='Hide').click()`);
await sleep(400);
const before = await p.ev(`[document.querySelectorAll('[data-tk-hide]').length, document.querySelectorAll('.tirekick-marks, .tirekick-sticker').length]`);
await R(p, `r.querySelector('[data-mode=reseller]').click()`);
await sleep(500);
const after = await p.ev(`[document.querySelectorAll('[data-tk-hide]').length, document.querySelectorAll('.tirekick-marks').length]`);
ok("switching mode keeps the free marks and what you hid", before[0] === 1 && after[0] === 1 && after[1] > 0, { before, after });
await R(p, `r.querySelector('[data-view=saved]').click()`);
await sleep(300);
await R(p, `r.querySelector('.hidden-box').open = true`);
await sleep(100);
await store(`{saved:{'ebay:5555555555':{t:'Something saved elsewhere',u:'javascript:alert(1)',p0:10,a0:${Date.now()},p:10,a:${Date.now()}}}}`);
await sleep(600);
ok("the Hidden section stays open while Saved redraws", await R(p, `return r.querySelector('.hidden-box')?.open === true`));
ok("Saved links never point anywhere but eBay or Facebook", await R(p, `return [...r.querySelectorAll('.saved-body a[href]')].every(a=>/^https:\\/\\/www\\.(ebay|facebook)\\.com\\//.test(a.href)) && r.querySelector('.saved-body a[href*="5555555555"]')?.href === 'https://www.ebay.com/itm/5555555555'`));

// ---------- Home and the toolbar number ----------
const NOW = Date.now(), DAY = 864e5;
const day = (i: number) => new Date(NOW - i * DAY).toLocaleDateString("en-CA");
await reset(`{monthlyBudget:10, alertsAck:{},
  usage:{days:{'${day(0)}':{usd:0.12,calls:3,models:{'claude-haiku-5-5':{usd:0.12,calls:3}}},'${day(4)}':{usd:0.05,calls:1,models:{'claude-sonnet-5-5':{usd:0.05,calls:1}}}}},
  saved:{'ebay:1000000000001':{t:'Game Boy Advance SP Cobalt',u:'https://www.ebay.com/itm/1000000000001',p0:70,a0:${NOW - 9 * DAY},p:52,a:${NOW - DAY}},
         'ebay:1000000000002':{t:'Game Boy Advance SP Pearl',u:'https://www.ebay.com/itm/1000000000002',p0:79,a0:${NOW - 5 * DAY},p:79,a:${NOW - DAY}},
         'fb:991':{t:'Super Nintendo console',u:'javascript:evil()',p0:120,a0:${NOW - 3 * DAY},p:95,a:${NOW - 2 * DAY}}},
  savedSearches:{'ebay|game boy sp':{site:'ebay',q:'game boy sp',url:'https://evil.example/',a0:${NOW - 8 * DAY},v:${NOW - 2 * DAY},n:48,fresh:3,deal:60,deals:4}},
  stats:{since:${NOW - 12 * DAY},scans:14,saves:6}}`);
await sleep(600);
const badge = () => o.ev(`chrome.action.getBadgeText({})`);
const title = () => o.ev(`chrome.action.getTitle({})`);
ok("the toolbar number counts cheaper saved listings and searches at your price", (await badge()) === "3" && /got cheaper/.test(await title()) && /at your price/.test(await title()), [await badge(), await title()]);
p = await openPanel(SEARCH);
ok("the Home tab shows the same number before you look", (await R(p, `return r.querySelector('[data-view=home] .cnt').textContent`)) === "3");
await R(p, `r.querySelector('[data-view=home]').click()`);
await sleep(1200);
ok("Home lists what's worth another look", (await R(p, `return r.querySelectorAll('.hm-alert').length`)) === 3);
ok("looking at Home clears the number", (await badge()) === "" && !!(await get("alertsAck")), await badge());
ok("Home only links to eBay and Facebook", await R(p, `return [...r.querySelectorAll('.view-home a[href]')].every(a=>/^https:\\/\\/www\\.(ebay|facebook)\\.com\\//.test(a.href))`));
const tiles = await R(p, `return [...r.querySelectorAll('.hm-tile span')].map(s=>s.textContent).join('|')`);
ok("Home's numbers are what you saved, not spending", tiles === "Saved listings|Price drops|Saved searches|At your price", tiles);
ok("30 days of spend: one labeled chart, a table view, model names", await R(p, `const plot=r.querySelector('.hm .plot'); return plot.getAttribute('role')==='img' && /30 days/.test(plot.getAttribute('aria-label')) && r.querySelectorAll('.hm-table tbody tr').length===2 && /Haiku 5.5/.test(r.querySelector('.view-home').textContent) && !r.querySelector('.hm .col[tabindex], button.col')`));
ok("no usage counters on Home", await R(p, `return !/What you use/.test(r.querySelector('.view-home').textContent)`));
const version = await o.ev(`chrome.runtime.getManifest().version`);
ok("Home shows the version", await R(p, `return r.querySelector('.hm-foot').textContent.includes(${JSON.stringify(version)})`));
const versionName = await o.ev(`chrome.runtime.getManifest().version_name || ""`);
if (versionName) ok("a -dev build says so on Home", await R(p, `return r.querySelector('.hm-foot').textContent.includes(${JSON.stringify(versionName)})`));
await store(`{listingMemory:{}, stats:{}, saved:{}, savedSearches:{}, finds:{}, startHidden:false}`);
await sleep(800);
// four steps for buyers and sellers, and a fifth (pin the icon) where the browser can say whether it's pinned
ok("a first visit gets a getting-started checklist, with a seller's step", await R(p, `const n=r.querySelectorAll('.hm-steps li').length; return /Getting started/.test(r.querySelector('.view-home').textContent) && (n===4 || n===5) && /Price something to sell/.test(r.querySelector('.hm-steps').textContent)`));
await R(p, `[...r.querySelectorAll('.view-home button')].find(b=>b.textContent==='Hide').click()`);
await sleep(800);
ok("…which can be hidden and brought back", (await get("startHidden")) === true && (await R(p, `return [...r.querySelectorAll('.view-home button')].some(b=>/Show getting started/.test(b.textContent))`)));
ok("Home says so when there is nothing to show yet", await R(p, `return [...r.querySelectorAll('.hm-empty')].length >= 1`));
await c.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 760, deviceScaleFactor: 1, mobile: false }, p.sessionId);
await sleep(500);
ok("Home fits a narrow window without sideways scrolling", await R(p, `const b=r.querySelector('.body'); return b.scrollWidth <= b.clientWidth + 1 && r.querySelector('.panel').getBoundingClientRect().right <= innerWidth`));
await c.send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false }, p.sessionId);

// Tirekick's own page, for anywhere else: one tab, brought back rather than opened twice
const pages = async () => (await c.send("Target.getTargets")).targetInfos.filter((t: any) => t.type === "page").length;
const n0 = await pages();
await o.ev(`chrome.runtime.sendMessage({type:'openHome'})`);
await sleep(1500);
const n1 = await pages();
await o.ev(`chrome.runtime.sendMessage({type:'openHome'})`);
await sleep(1000);
ok("Open Tirekick home opens its own page, and only once", n1 === n0 + 1 && (await pages()) === n1, { n0, n1, now: await pages() });
{
  const { targetInfos } = await c.send("Target.getTargets");
  for (const t of targetInfos) if (t.url.includes("/hub/hub.html")) await c.send("Target.closeTarget", { targetId: t.targetId });
  await store(`{saved:{'ebay:111':{t:'Pentax on eBay',u:'https://www.ebay.com/itm/111',p:80,p0:95,a:1,a0:1},'fb:222':{t:'Pentax on Marketplace',u:'https://www.facebook.com/marketplace/item/222/',p:60,p0:60,a:2,a0:2}}, savedSearches:{'ebay|pentax':{site:'ebay',q:'pentax',v:1},'facebook|pentax':{site:'facebook',q:'pentax',v:2}}}`);
  const hub = await open(`chrome-extension://${EXT}/hub/hub.html?q=pentax+k1000`);
  await sleep(9000); // a sold lookup waits its turn (lookups are spaced out)
  const view = await hub.ev(`({
    tags: [...document.querySelectorAll('#saved .tag')].map(t=>t.textContent),
    ebay: document.querySelector('#on-ebay').href, fb: document.querySelector('#on-fb').href,
    answer: document.querySelector('#answer').textContent,
    home: !!document.querySelector('#home .hm h3'),
  })`);
  ok("its Saved list marks each listing and search eBay or Marketplace", ["eBay", "Marketplace"].every((x) => view.tags.filter((t: string) => t === x).length === 2), view.tags);
  ok("looking something up links to that search on each site", /ebay\.com\/sch\/i\.html\?_nkw=pentax%20k1000/.test(view.ebay) && /facebook\.com\/marketplace\/search\?query=pentax%20k1000/.test(view.fb), [view.ebay, view.fb]);
  ok("…and says what it sold for on eBay, and how sure that is", /Typical price, used\$58/.test(view.answer) && /10 sales/.test(view.answer) && /Check a few/.test(view.answer), view.answer.slice(0, 200));
  // what goes into that number: only the thing itself, sold
  const sm = await hub.ev(`fetch(Tirekick.soldUrl("pentax k1000", "3000")).then(r=>r.text()).then(t=>{const m=Tirekick.summarizeSold(t,{query:"pentax k1000"}); return {n:m.n, median:m.median, ship:m.ship, confidence:m.confidence, dropped:m.dropped}})`);
  ok("sold prices leave out best-offer sales, lots, parts, other things and far-off prices", sm.n === 10 && sm.median === 58 && JSON.stringify(sm.dropped) === JSON.stringify({ offers: 1, lots: 1, parts: 1, unrelated: 1, outliers: 1, foreign: 0, ranges: 0 }), sm);
  ok("…say what buyers paid to ship, and how much to trust them", sm.ship === 9 && sm.confidence === "fair", sm);
  ok("…with Home below, as in the panel", view.home);
  // An asking price: the buyer's word and the resale margin, worked out as you type, with no new lookup.
  const hits = async () => Object.values(await p.ev(`fetch('/sold-hits').then(r=>r.json())`) as Record<string, number>).reduce((a, b) => a + b, 0);
  const before = await hits();
  const typed = async (v: string) => {
    await hub.ev(`(() => { const el = document.querySelector('#look-price'); el.value = ${JSON.stringify(v)}; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(100);
    return hub.ev(`({ text: document.querySelector('#price-read').textContent, v: document.querySelector('#price-read').dataset.v || '' })`);
  };
  const flip = () => hub.ev(`({ shown: !document.querySelector('#flip').hidden, text: document.querySelector('#flip-out').textContent, call: document.querySelector('#flip-out').dataset.call || '' })`);
  const f0 = await flip();
  ok("the flip check says the most to pay for the profit you want, before any asking price", f0.shown && f0.call === "" && /Pay up to \$20 for a \$20 profit/.test(f0.text) && /Resold at \$58 on eBay, less 13\.6% fees, \$9 shipping/.test(f0.text), f0);
  const ask = await hub.ev(`({ q: document.querySelector('#ask-q').textContent, s: document.querySelector('#ask-s').textContent })`);
  ok("…with questions for the seller about that thing, and a safety checklist, ready to copy", /^Hi! A few questions about the pentax k1000:\n- /.test(ask.q) && /^Before you meet:\n- Meet somewhere public/.test(ask.s), ask);
  const r40 = await typed("40");
  ok("an asking price gets the buyer's word", r40.v === "good" && /^Good price\$18 below the typical price \(\$58, from 10 eBay sales\)/.test(r40.text), r40);
  const f40 = await flip();
  ok("…and the flip check's call: Pass when an offer at the most to pay would be a lowball", f40.call === "pass" && /^Pass/.test(f40.text) && /\$20 or less for your \$20/.test(f40.text), f40);
  await typed("25");
  const f25 = await flip();
  ok("…Offer, with the amount, when it's close", f25.call === "offer" && /^Offer \$20/.test(f25.text) && /leaves about \$16 profit/.test(f25.text), f25);
  await typed("15");
  const f15 = await flip();
  ok("…Buy when it's at or under it", f15.call === "buy" && /^Buy/.test(f15.text) && /\$26 profit, \$6 more than you want/.test(f15.text), f15);
  await hub.ev(`(() => { const el = document.querySelector('#flip-profit'); el.value = '30'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await sleep(300);
  const f30 = await flip();
  ok("…and a different profit changes it at once, and is kept in settings", f30.call === "pass" && /Pay up to \$10 for a \$30 profit/.test(f30.text) && (await hub.ev(`chrome.storage.local.get('flipProfit')`)).flipProfit === 30, f30);
  await hub.ev(`chrome.storage.local.set({ flipProfit: 20 })`);
  const r70 = await typed("70");
  ok("…changes as you type, with no new lookup", r70.v === "pass" && /^Above typical/.test(r70.text) && (await flip()).call === "pass" && (await hits()) === before, [r70, before, await hits()]);
  ok("…and goes when the box is empty", (await typed("")).text === "" && (await flip()).call === "");
  // The workbench: a find of your own, kept with what it sells for, checked again from that with no new lookup
  ok("the workbench is hidden while it has nothing on it", await hub.ev(`document.querySelector('#bench').hidden`));
  await typed("25");
  await hub.ev(`document.querySelector('#flip-keep').click()`);
  await sleep(500);
  const finds1 = Object.entries((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {}) as [string, Record<string, unknown>][];
  const bench1 = await hub.ev(`({ shown: !document.querySelector('#bench').hidden, rows: [...document.querySelectorAll('#bench .find')].map(r => ({ call: r.dataset.call, text: r.textContent })), said: document.querySelector('#flip-kept').textContent })`);
  ok("Add to workbench keeps the find with its asking price and typical price", finds1.length === 1 && finds1[0][1].t === "pentax k1000" && finds1[0][1].ask === 25 && finds1[0][1].sold === 58 && finds1[0][1].ship === 9 && bench1.said === "Added to the workbench", finds1);
  ok("…and shows it on the workbench with its call and the most to pay", bench1.shown && bench1.rows.length === 1 && bench1.rows[0].call === "offer" && /Offer \$20/.test(bench1.rows[0].text) && /Pay up to \$20 · typical \$58/.test(bench1.rows[0].text), bench1);
  await hub.ev(`document.querySelector('#flip-keep').click()`);
  await sleep(400);
  ok("…the same words again update that find rather than adding one", Object.keys((await hub.ev(`chrome.storage.local.get('finds')`)).finds).length === 1 && (await hub.ev(`document.querySelector('#flip-kept').textContent`)) === "Updated on the workbench");
  await hub.ev(`(() => { const el = document.querySelector('#bench .find input[aria-label^="Asking"]'); el.focus(); el.value = '15'; el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); })()`);
  await sleep(500);
  const bench2 = { call: await hub.ev(`document.querySelector('#bench .find').dataset.call`), ask: (Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds)[0] as { ask: number }).ask };
  ok("…a new asking price on the workbench is kept, and the call follows it", bench2.call === "buy" && bench2.ask === 15, bench2);
  const pick = (v: string) => hub.ev(`(() => { const el = document.querySelector('#bench .find select'); el.value = '${v}'; el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const benchNow = async () => ({ ...(await hub.ev(`({ call: document.querySelector('#bench .find').dataset.call, text: document.querySelector('#bench .find').textContent, sum: document.querySelector('#bench-sum').textContent })`)), find: Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds)[0] as Record<string, unknown> });
  await pick("bought");
  await sleep(500);
  const b1 = await benchNow();
  ok("marked Bought, what you paid starts at the asking price, with what it should leave", b1.call === "bought" && b1.find.st === "bought" && b1.find.paid === 15 && /Should leave ~\$26 profit at the typical \$58/.test(b1.text) && /1 bought and not sold yet: \$15 in it, ~\$26 to come/.test(b1.sum), b1);
  await pick("sold");
  await sleep(500);
  await hub.ev(`(() => { const el = document.querySelector('#bench .find input[aria-label^="Sold for"]'); el.focus(); el.value = '70'; el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); })()`);
  await sleep(500);
  const b2 = await benchNow();
  ok("…then Sold, with what it sold for: the profit after fees and shipping, and the total", b2.call === "sold" && b2.find.out === 70 && /\$36 profit after 13\.6% fees, ~\$9 shipping/.test(b2.text) && /^1 sold, \$36 profit$/.test(b2.sum), b2);
  await hub.ev(`[...document.querySelectorAll('#bench .find button')].find(b => b.textContent === 'Remove').click()`);
  await sleep(500);
  ok("…and Remove takes it off", await hub.ev(`document.querySelector('#bench').hidden`) && !Object.keys((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {}).length);
  const undo = await hub.ev(`({ shown: !document.querySelector('#bench-undo').hidden, text: document.querySelector('#bench-undo').textContent, focused: document.activeElement?.textContent })`);
  ok("…with Undo offered, and focused", undo.shown && /Removed “pentax k1000” from the workbench/.test(undo.text) && undo.focused === "Undo", undo);
  await hub.ev(`document.querySelector('#bench-undo button').click()`); await sleep(600);
  const undone = Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {}) as Record<string, unknown>[];
  ok("…Undo puts it back as it was, sold for and all", undone.length === 1 && undone[0].out === 70 && !(await hub.ev(`document.querySelector('#bench').hidden`)) && (await hub.ev(`document.querySelector('#bench-undo').hidden`)), undone);
  await hub.ev(`[...document.querySelectorAll('#bench .find button')].find(b => b.textContent === 'Remove').click()`); await sleep(600);
  await typed("");
  // A saved listing goes onto the workbench too, with the link back to it
  await hub.ev(`[...document.querySelectorAll('#saved .row')].find(r => /Pentax on eBay/.test(r.textContent)).querySelector('.to-bench').click()`);
  await sleep(600);
  const fromSaved = { finds: Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {}) as Record<string, unknown>[], row: await hub.ev(`document.querySelector('#bench .find')?.textContent || ''`), link: await hub.ev(`document.querySelector('#bench .find a.open')?.href || ''`), saved: await hub.ev(`[...document.querySelectorAll('#saved .row')].find(r => /Pentax on eBay/.test(r.textContent)).textContent`) };
  ok("a saved listing goes onto the workbench with its price and its link, and Saved says it's there", fromSaved.finds.length === 1 && fromSaved.finds[0].k === "ebay:111" && fromSaved.finds[0].ask === 80 && fromSaved.link === "https://www.ebay.com/itm/111" && /On the workbench/.test(fromSaved.saved), fromSaved);
  await hub.ev(`chrome.runtime.sendMessage({ type: 'storeEdit', payload: { name: 'finds', edit: { clear: true } } })`);
  await sleep(300);
  // From a photo: with the AI on, it names the thing from a photo you pick; you check the words, nothing is priced yet
  ok("the sell helper offers From a photo when the AI is on", !(await hub.ev(`document.querySelector('#sell-photo').hidden`)));
  const keyWas = (await hub.ev(`chrome.storage.local.get('anthropicKey')`)).anthropicKey;
  await hub.ev(`chrome.storage.local.set({ anthropicKey: 'sk-ant-test' })`);
  const sellApi = await hits();
  await hub.ev(`(async () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const x = c.getContext('2d'); x.fillStyle = '#8a6'; x.fillRect(0, 0, 1600, 1200); x.fillStyle = '#123'; x.fillRect(400, 300, 800, 600);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png')); const dt = new DataTransfer(); dt.items.add(new File([blob], 'camera.png', { type: 'image/png' }));
    const f = document.querySelector('#sell-photo-file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  for (let i = 0; i < 300 && !/read it as|couldn't|err|isn't/.test(await hub.ev(`document.querySelector('#sell-named').textContent`)); i++) await sleep(100);
  const named = { q: await hub.ev(`document.querySelector('#sell-q').value`), note: await hub.ev(`document.querySelector('#sell-named').textContent`), out: await hub.ev(`document.querySelector('#sell-out').textContent`), asks: await hub.ev(`document.querySelector('#sell-asks').textContent`), file: await hub.ev(`document.querySelector('#sell-photo-file').value`) };
  ok("…the AI's words fill the box with any price taken out, with what it noticed, and nothing is priced until you press Price it", named.q === "Pentax K1000 35mm film camera" && /isn't sure of the exact model/.test(named.note) && /50mm lens on it/.test(named.note) && named.out === "" && /Does everything work\?/.test(named.asks) && named.file === "" && (await hits()) === sellApi, named);
  await hub.ev(`chrome.storage.local.set({ anthropicKey: ${JSON.stringify(keyWas)} })`);
  // The sell helper: the details that move the price as you type, then prices from the same (cached) eBay sales
  const sellHits = await hits();
  await hub.ev(`(() => { const q = document.querySelector('#sell-q'); q.value = 'pentax k1000'; q.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  ok("the sell helper lists the details to settle as you type, ending with whether it works and what comes with it", /Does everything work\?/.test(await hub.ev(`document.querySelector('#sell-asks').textContent`)));
  await hub.ev(`document.querySelector('#sell-go').click()`);
  await sleep(1500);
  const sell0 = await hub.ev(`document.querySelector('#sell-out').textContent`);
  ok("…Price it gives list and sell-fast prices from eBay sales, where to sell, a title and photos to take", /List at\$\d+/.test(sell0) && /Sell fast\$\d+/.test(sell0) && /From 10 eBay sales at \$58/.test(sell0) && /Where: Ships easily/.test(sell0) && /Title:Pentax K1000/.test(sell0) && /Type what you paid/.test(sell0), sell0.slice(0, 300));
  ok("…from the cached lookup, with no new request to eBay", (await hits()) === sellHits);
  ok("…and the AI's note goes once it's priced", (await hub.ev(`document.querySelector('#sell-named').textContent`)) === "");
  await hub.ev(`(() => { const el = document.querySelector('#sell-paid'); el.value = '15'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  const sell1 = await hub.ev(`document.querySelector('#sell-out').textContent`);
  ok("…what you paid gives your lowest price, the least that keeps your profit", /Your lowest\$52you keep ~\$21\. Keeps your \$20 profit/.test(sell1), sell1.slice(0, 300));
  await hub.ev(`(() => { const el = document.querySelector('#flip-profit'); el.value = '30'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  ok("…a different profit you want changes your lowest at once", /Your lowest\$63/.test(await hub.ev(`document.querySelector('#sell-out').textContent`)));
  await hub.ev(`(() => { const el = document.querySelector('#flip-profit'); el.value = '20'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  await hub.ev(`[...document.querySelectorAll('#sell-out button')].find(b => b.textContent === 'Add to workbench').click()`);
  await sleep(500);
  const sold = Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {}) as Record<string, unknown>[];
  ok("…and Add to workbench keeps it as Listed, at the list price, with what you paid, the lowest and the typical price", sold.length === 1 && sold[0].st === "listed" && sold[0].paid === 15 && sold[0].lo === 52 && (sold[0].lp as number) > 58 && sold[0].sold === 58, sold);
  const listedRow = await hub.ev(`({ call: document.querySelector('#bench .find').dataset.call, text: document.querySelector('#bench .find').textContent, sum: document.querySelector('#bench-sum').textContent })`);
  ok("…the workbench shows it Listed, with the profit it should leave and the sell-fast and lowest prices", listedRow.call === "listed" && /Should leave ~\$\d+ profit at \$\d+ · sell fast \$\d+, lowest \$52/.test(listedRow.text) && /^1 listed and not sold yet: \$15 in it, ~\$\d+ to come at their prices$/.test(listedRow.sum), listedRow);
  // Something of your own: nothing paid, so what it brings in after fees rather than a profit
  await hub.ev(`chrome.runtime.sendMessage({ type: 'storeEdit', payload: { name: 'finds', edit: { clear: true } } })`);
  await sleep(300);
  await hub.ev(`(() => { const el = document.querySelector('#sell-paid'); el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  await hub.ev(`[...document.querySelectorAll('#sell-out button')].find(b => b.textContent === 'Add to workbench').click()`);
  await sleep(500);
  const own = { find: Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {})[0] as Record<string, unknown>, text: await hub.ev(`document.querySelector('#bench .find').textContent`), sum: await hub.ev(`document.querySelector('#bench-sum').textContent`) };
  ok("…something of your own (nothing paid) shows what it brings in after fees, not a profit", own.find.st === "listed" && !("paid" in own.find) && !("lo" in own.find) && /~\$\d+ to you after fees at \$\d+/.test(own.text) && /after fees from your own things/.test(own.sum) && !/profit/.test(own.sum), own);
  await hub.ev(`(() => { const el = document.querySelector('#bench .find select'); el.value = 'sold'; el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await sleep(500);
  await hub.ev(`(() => { const el = document.querySelector('#bench .find input[aria-label^="Sold for"]'); el.focus(); el.value = '70'; el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); })()`);
  await sleep(500);
  const ownSold = await hub.ev(`({ text: document.querySelector('#bench .find').textContent, sum: document.querySelector('#bench-sum').textContent })`);
  ok("…and once sold, what it brought in after fees and shipping", /~\$51 to you after 13\.6% fees, ~\$9 shipping/.test(ownSold.text) && /^1 sold, \$51 after fees from your own things$/.test(ownSold.sum), ownSold);
  // Local pickup: no fees or shipping come off what it brings in
  await hub.ev(`chrome.runtime.sendMessage({ type: 'storeEdit', payload: { name: 'finds', edit: { clear: true } } })`);
  await sleep(300);
  await hub.ev(`(() => { const el = document.querySelector('#sell-local'); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await sleep(100);
  await hub.ev(`[...document.querySelectorAll('#sell-out button')].find(b => b.textContent === 'Add to workbench').click()`);
  await sleep(500);
  const pickup = { find: Object.values((await hub.ev(`chrome.storage.local.get('finds')`)).finds || {})[0] as Record<string, unknown>, text: await hub.ev(`document.querySelector('#bench .find').textContent`) };
  ok("…a local pickup sale is kept as one, with no fees taken off what it brings in", pickup.find.lc === true && pickup.text.includes(`~$${pickup.find.lp} to you (local pickup, no fees)`), pickup);
  await hub.ev(`(() => { const el = document.querySelector('#sell-local'); el.checked = false; el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await hub.ev(`chrome.runtime.sendMessage({ type: 'storeEdit', payload: { name: 'finds', edit: { clear: true } } })`);
  await sleep(300);
  // One saved search: no "Open all" button, and nothing in its place (it used to print "null")
  await store(`{savedSearches:{'ebay|pentax':{site:'ebay',q:'pentax',v:1}}}`);
  await sleep(500);
  const one = await hub.ev(`document.querySelector('#saved').textContent`);
  ok("one saved search leaves no stray \"null\" in Saved", !/null/.test(one) && /pentax/.test(one), one.slice(0, 200));
  await hub.close();
}

// the toolbar icon with something new: from tucked away, a click shows Home, a second one tucks the panel away
await R(p, `r.querySelector('[data-act=toggle]').click()`);
await sleep(400);
await p.ev(`window.dispatchEvent(new CustomEvent('tirekick-show', { detail: { view: 'home', toggle: true } }))`);
await sleep(400);
const shownHome = await R(p, `return r.querySelector('.wrap').classList.contains('open') && !r.querySelector('.view-home').hidden`);
await p.ev(`window.dispatchEvent(new CustomEvent('tirekick-show', { detail: { view: 'home', toggle: true } }))`);
await sleep(400);
ok("the toolbar icon opens on Home, and a second click tucks it away", shownHome && !(await R(p, `return r.querySelector('.wrap').classList.contains('open')`)));

// ---------- backups and settings ----------
await reset(`{batchSize:10, provider:'anthropic'}`);
const backup = {
  app: "second-look", version: "0.20.0", // from before the rename: must still restore
  settings: { batchSize: 999, provider: "bogus", hideWords: "repro, box only", needWords: "working", feePct: "lots" },
  saved: { "ebay:123": { t: "ok", u: "javascript:alert(1)", p0: 5, a0: 1, p: 5, a: 1 }, "not a key": { t: "junk" } },
  savedSearches: { "ebay|x": { site: "ebay", q: "x", url: "https://evil.example/" } },
  stats: { scans: 4, bad: -3 },
};
const file = (await Deno.makeTempDir()) + "/backup.json";
await Deno.writeTextFile(file, JSON.stringify(backup));
const { root } = await c.send("DOM.getDocument", {}, o.sessionId);
const { nodeId } = await c.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#restoreFile" }, o.sessionId);
await c.send("DOM.setFileInputFiles", { files: [file], nodeId }, o.sessionId);
await sleep(1200);
const after2 = await o.ev(`chrome.storage.local.get(['saved','savedSearches','batchSize','provider','filterWords','feePct','stats'])`);
const msg = await o.ev(`document.getElementById('msg').textContent`);
ok("a restored backup rebuilds bad links, drops junk and keeps settings within limits", after2.saved?.["ebay:123"]?.u === "https://www.ebay.com/itm/123" && !after2.saved?.["not a key"] && after2.savedSearches?.["ebay|x"]?.url === "https://www.ebay.com/sch/i.html?_nkw=x" && after2.batchSize === 30 && after2.provider === "anthropic" && after2.stats?.scans === 4 && !("bad" in after2.stats), after2);
ok("…turns old word lists into the one words setting, and says what it did", after2.filterWords === '-repro -"box only" working' && /replaced/.test(msg) && /left out/.test(msg), { fw: after2.filterWords, msg });
// A backup from before the AI was opt-in: an AI that was set up stays on, one that wasn't stays off.
const restoreFrom = async (b: unknown) => {
  const f = (await Deno.makeTempDir()) + "/backup.json";
  await Deno.writeTextFile(f, JSON.stringify(b));
  const { root } = await c.send("DOM.getDocument", {}, o.sessionId);
  const { nodeId } = await c.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#restoreFile" }, o.sessionId);
  await c.send("DOM.setFileInputFiles", { files: [f], nodeId }, o.sessionId);
  await sleep(1200);
  return (await o.ev(`chrome.storage.local.get(['useAI'])`)).useAI;
};
await reset(`{useAI:false}`);
const kept = await restoreFrom({ app: "tirekick", version: "0.57.0", settings: { provider: "ollama", textModel: "qwen3:4b" } });
await reset(`{useAI:false}`);
const left = await restoreFrom({ app: "tirekick", version: "0.57.0", settings: { provider: "anthropic", batchSize: 12 } });
ok("an older backup with an AI set up (Ollama) restores with the AI on; one without leaves it off", kept === true && left === false, { kept, left });
ok("every saved field has a place on the settings page, with one words box", await o.ev(`FIELDS.every(f=>document.getElementById(f)) && !!document.getElementById('filterWords') && !document.getElementById('hideWords') && !document.getElementById('needWords') && !!document.getElementById('anthropicScanModel')`));
await reset(`{provider:'ollama', ollamaUrl:'http://10.255.255.1:11434', textModel:'qwen3:4b'}`);
p = await openPanel(SEARCH);
st = await scan(p);
ok("an Ollama address you haven't allowed is not contacted", /isn't allowed/.test(st), st);

// ---------- sold prices from Facebook, with eBay refusing ----------
await reset(`{useSoldComps:true}`);
await closeAll(/www\.ebay\.com/);
const fb = await openPanel("https://www.facebook.com/marketplace/albuquerque/search?query=blockme");
await R(fb, `const q=r.querySelector('#q'); q.value='blockme'; q.dispatchEvent(new Event('input'))`);
await sleep(1200);
await R(fb, `r.querySelector('[data-act=prices]').click()`);
await sleep(2500);
st = await R(fb, `return r.querySelector('.statusrow .status').textContent + ' ' + r.querySelector('.market').textContent`);
const paused = await o.ev(`chrome.storage.local.get(['soldWorkerPausedUntil','soldCooldownUntil'])`);
ok("a refused lookup from Facebook pauses only that route and says how to get going again", /Open eBay/.test(st) && paused.soldWorkerPausedUntil > Date.now() && !(paused.soldCooldownUntil > Date.now()), { st, paused });

// ---------- one eBay lookup for a search two tabs ask at once ----------
await reset(`{useSoldComps:true}`);
const slowA = await openPanel("https://www.ebay.com/sch/i.html?_nkw=slowsold+camera");
const slowB = await openPanel("https://www.ebay.com/sch/i.html?_nkw=slowsold+camera");
for (const p of [slowA, slowB]) await R(p, `const q=r.querySelector('#q'); q.value='slowsold camera'; q.dispatchEvent(new Event('input'))`);
await sleep(600);
await Promise.all([slowA, slowB].map((p) => R(p, `r.querySelector('[data-act=prices]').click()`)));
await sleep(9000);
const hits = await slowA.ev(`fetch('/sold-hits').then(r=>r.json())`);
const both = await Promise.all([slowA, slowB].map((p) => R(p, `return r.querySelector('.market').textContent`)));
ok("two tabs asking for the same search at once make one eBay lookup, and both get its answer", hits["slowsold camera|3000"] === 1 && both.every((t: string) => /Typical price/.test(t)), { hits, both });

// ---------- eBay's check coming back the same day pauses for longer ----------
await reset(`{useSoldComps:true, soldStrikes:{n:1, at:Date.now() - 2 * 3600e3}}`);
const again = await openPanel("https://www.ebay.com/sch/i.html?_nkw=blockme+again");
await R(again, `const q=r.querySelector('#q'); q.value='blockme again'; q.dispatchEvent(new Event('input'))`);
await sleep(600);
await R(again, `r.querySelector('[data-act=prices]').click()`);
await sleep(2500);
st = await R(again, `return r.querySelector('.market').textContent`);
const strikes = await get("soldStrikes");
const until = await get("soldCooldownUntil");
ok("a second browser check within a day pauses lookups for two hours, and says so", /paused 2 h/.test(st) && strikes?.n === 2 && until - Date.now() > 1.9 * 3600e3, { st, strikes, until });

// ---------- the price filter sets the store's own ----------
await reset();
const typeIn = (p: any, cls: string, v: string) => R(p, `const i=r.querySelector('${cls}'); i.focus(); i.value='${v}'; i.dispatchEvent(new Event('input',{bubbles:true}))`);
const pf = await openPanel(SEARCH + "&_pgn=3");
await R(pf, `r.querySelector('.qf-toggle').click()`); await sleep(100);
await typeIn(pf, ".qf-min", "20"); await typeIn(pf, ".qf-max", "80.5"); await sleep(300);
await pf.key("Enter"); await sleep(2500);
const pfAt = new URL(await pf.ev(`location.href`));
ok("Enter after a price sends it to eBay's own filter, rounded outward, from the first page", pfAt.searchParams.get("_udlo") === "20" && pfAt.searchParams.get("_udhi") === "81" && !pfAt.searchParams.has("_pgn") && pfAt.searchParams.get("_nkw") === "pentax k1000", pfAt.href);
await R(pf, `r.querySelector('[data-act=tab]').click()`); await sleep(400);
const pfBox = await R(pf, `return [r.querySelector('.qf-min').value, r.querySelector('.qf-max').value, r.querySelector('.qf-apply').hidden, r.querySelector('.qf-toggle').textContent].join('|')`);
ok("after the reload the Filter box shows the store's price, with nothing left to apply", pfBox === "20|81|true|Filter (2)", pfBox);
await R(pf, `r.querySelector('.qf-toggle').click()`); await sleep(100);
await R(pf, `r.querySelector('.qf-clear').click()`); await sleep(2500);
const pfCleared = new URL(await pf.ev(`location.href`));
ok("clearing the filter clears the store's price too", !pfCleared.searchParams.has("_udlo") && !pfCleared.searchParams.has("_udhi"), pfCleared.href);
// the store's own menu: a price set there shows in Tirekick's box
const pfSite = await openPanel(SEARCH + "&_udhi=150");
ok("a price set with eBay's own menu shows in the Filter box", (await R(pfSite, `return r.querySelector('.qf-max').value`)) === "150");
// a saved filter whose price isn't in the address: applies on the page, and offers to set the store's
await reset(`{quickFilters:{"ebay|pentax k1000":{words:"",min:0,max:60,fresh:false,broken:"",junk:false,deal:0,a:Date.now()}}}`);
const pfSaved = await openPanel(SEARCH);
await R(pfSaved, `r.querySelector('.qf-toggle').click()`); await sleep(100);
ok("a saved price not in the address offers Apply on eBay, and doesn't reload by itself", !(await R(pfSaved, `return r.querySelector('.qf-apply').hidden`)) && !new URL(await pfSaved.ev(`location.href`)).searchParams.has("_udhi"));
await R(pfSaved, `r.querySelector('.qf-apply').click()`); await sleep(2500);
ok("Apply on eBay sets it", new URL(await pfSaved.ev(`location.href`)).searchParams.get("_udhi") === "60");
const fbp = await openPanel("https://www.facebook.com/marketplace/albuquerque/search?query=camera");
await R(fbp, `r.querySelector('.qf-toggle').click()`); await sleep(100);
await typeIn(fbp, ".qf-max", "100"); await sleep(300);
await fbp.key("Escape"); await sleep(2500);
const fbAt = new URL(await fbp.ev(`location.href`));
ok("on Marketplace, Esc after a price sets its maxPrice", fbAt.searchParams.get("maxPrice") === "100" && fbAt.searchParams.get("query") === "camera", fbAt.href);
// the store's own choices: condition and free shipping on eBay, set together when the box folds
await reset();
const sr = await openPanel(SEARCH);
await R(sr, `r.querySelector('.qf-toggle').click()`); await sleep(100);
const rowEbay = await R(sr, `return [...r.querySelectorAll('.qf-store [data-store]')].map(e=>e.dataset.store).join(',')`);
ok("eBay's row has condition, format, free shipping and US only", rowEbay === "cond,format,freeShip,usOnly", rowEbay);
await R(sr, `const s=r.querySelector('select[data-store=cond]'); s.value='used'; s.dispatchEvent(new Event('change',{bubbles:true}))`);
await R(sr, `r.querySelector('button[data-store=freeShip]').click()`); await sleep(300);
ok("a store choice waits for the box to fold (no reload yet), and offers Apply", !new URL(await sr.ev(`location.href`)).searchParams.has("LH_FS") && !(await R(sr, `return r.querySelector('.qf-apply').hidden`)));
await R(sr, `r.querySelector('.qf-toggle').click()`); await sleep(2500);
const srAt = new URL(await sr.ev(`location.href`));
ok("folding the box sets eBay's condition and free shipping", srAt.searchParams.get("LH_ItemCondition") === "3000" && srAt.searchParams.get("LH_FS") === "1", srAt.href);
await R(sr, `r.querySelector('[data-act=tab]').click()`); await sleep(400);
const srBox = await R(sr, `return [r.querySelector('select[data-store=cond]').value, r.querySelector('button[data-store=freeShip]').getAttribute('aria-pressed'), r.querySelector('.qf-toggle').textContent].join('|')`);
ok("after the reload the row shows them, and Filter counts them", srBox === "used|true|Filter (2)", srBox);
const fbr = await openPanel("https://www.facebook.com/marketplace/albuquerque/search?query=camera");
await R(fbr, `r.querySelector('.qf-toggle').click()`); await sleep(100);
const rowFb = await R(fbr, `return [...r.querySelectorAll('.qf-store [data-store]')].map(e=>e.dataset.store).join(',')`);
ok("Marketplace's row has condition, delivery and listed within", rowFb === "cond,delivery,listed", rowFb);
await R(fbr, `const s=r.querySelector('select[data-store=listed]'); s.value='7'; s.dispatchEvent(new Event('change',{bubbles:true}))`); await sleep(300);
await R(fbr, `r.querySelector('.qf-apply').click()`); await sleep(2500);
ok("Apply on Marketplace sets listed in the last week", new URL(await fbr.ev(`location.href`)).searchParams.get("daysSinceListed") === "7");
// Hide accessories: a quick filter of Tirekick's own, there when the page has a search
await reset();
const acc = await openPanel(SEARCH);
ok("Hide accessories shows on a search", !(await R(acc, `return r.querySelector('[data-q=parts]').hidden`)));
await R(acc, `r.querySelector('[data-q=parts]').click()`); await sleep(700);
ok("…and stays on for that search", (await R(acc, `return r.querySelector('[data-q=parts]').getAttribute('aria-pressed')`)) === "true" && (await get("quickFilters"))?.["ebay|pentax k1000"]?.parts === true, await get("quickFilters"));
await closeAll(/www\.(ebay|facebook)\.com/);

// ---------- no errors ----------
const ours = errors.filter((e) => !/favicon|ERR_|net::/.test(e || ""));
ok("no page and no extension page logged an error", !ours.length, ours.slice(0, 5));
console.log(fails ? `${fails} FAILED` : "all passed");
c.close();
