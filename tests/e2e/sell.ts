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

// Facebook changes pages without loading a new one, and can keep the last page's listings in the page: moving from
// a feed to the create form (or to Your listings) takes every tag, mark and hover button off them, and none come back.
{
  const fb = await open("https://www.facebook.com/marketplace/?feed=1"); await sleep(2500);
  const marks = () => fb.ev(`document.querySelectorAll('.tirekick-sticker,.tirekick-marks,[data-tirekick-key]').length`);
  const before = await marks();
  for (const path of ["/marketplace/create/item", "/marketplace/you/selling"]) {
    await fb.ev(`history.pushState({}, '', '${path}')`); await sleep(3500);
    ok(`Facebook feed -> ${path}: the feed's tags and hover buttons are gone`, before > 0 && (await marks()) === 0, { before, after: await marks() });
    await fb.ev(`history.pushState({}, '', '/marketplace/?feed=1')`); await sleep(3000);
  }
  await fb.close();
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

// Step 1: the prices beside the price box. The words follow the title typed on the form; Price it gives List at and
// Sell fast from eBay sales; Use types one into the price box the way typing would (the page hears it); a line under
// the price box has the same two.
const f = await open("https://www.facebook.com/marketplace/create/item"); await sleep(1200);
await f.ev(`(()=>{const i=document.querySelector('label input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'Pentax K1000 camera'); i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
await sleep(1500);
await sh(f, `r.querySelector('[data-act=tab]')?.click()`); await sleep(300);
ok("the words follow the title typed on the form", (await sh(f, `return r.querySelector('.sf-q').value`)) === "Pentax K1000 camera");
ok("no line under the price box before Price it", (await f.ev(`document.querySelectorAll('.tirekick-sellhint').length`)) === 0);
await sh(f, `r.querySelector('.sf-form button').click()`); await sleep(3000);
const cells = await sh(f, `return [...r.querySelectorAll('.sf-cell')].map(c=>c.textContent)`);
ok("Price it: List at and Sell fast from eBay sales", Array.isArray(cells) && cells.length === 2 && /List at\$\d+/.test(cells[0]) && /Sell fast\$\d+/.test(cells[1]), cells);
const listAt = (cells[0] || "").match(/\$(\d+)/)?.[1];
const fbNote = await sh(f, `return r.querySelector('.sf-out').textContent`);
ok("on Marketplace it's priced for local pickup: no eBay fee or shipping", /local pickup/.test(fbNote) && !/Prices include shipping/.test(fbNote) && !/% fees/.test(fbNote), fbNote);
ok("no Buyer/Reseller switch on a sell form", await sh(f, `const m=r.querySelector('.modebar'); return !m || getComputedStyle(m).display==='none'`));
await sh(f, `r.querySelector('.sf-cell button').click()`); await sleep(300);
const box = await f.ev(`(()=>{const i=document.querySelectorAll('label input')[1]; return {v:i.value, heard:i.dataset.heard}})()`);
ok("Use types the list price into the price box, and the page hears it", box.v === listAt && box.heard === listAt, { box, listAt });
ok("…and says so", /in the price box/.test(await sh(f, `return r.querySelector('.sf-out [role=status]').textContent`)));
const hint = await f.ev(`(()=>{const n=document.querySelector('.tirekick-sellhint'); return n && {after: n.previousElementSibling?.textContent, text:n.textContent}})()`);
ok("the line has its own styles (orange buttons), on a page with no tags", await f.ev(`(()=>{const b=document.querySelector('.tirekick-sellhint button'); return !!document.getElementById('tirekick-styles') && b && getComputedStyle(b).borderRadius==='999px'})()`));
ok("a line under the price box has List at and Sell fast", !!hint && /^Price/.test(hint.after) && /List at \$\d+/.test(hint.text) && /Sell fast \$\d+/.test(hint.text), hint);
await f.ev(`document.querySelector('.tirekick-sellhint').querySelectorAll('button')[1].click()`); await sleep(200);
const fast = (cells[1] || "").match(/\$(\d+)/)?.[1];
ok("its Sell fast button types that price instead", (await f.ev(`document.querySelectorAll('label input')[1].value`)) === fast, fast);
// The page redraws its form: the line comes back under the new price box.
await f.ev(`(()=>{const l=document.querySelectorAll('label')[1]; const n=l.cloneNode(true); document.querySelector('.tirekick-sellhint').remove(); l.replaceWith(n)})()`); await sleep(1600);
ok("the line comes back when the page redraws its form", (await f.ev(`document.querySelectorAll('label')[1].nextElementSibling?.className`)) === "tirekick-sellhint");
ok("nothing submitted the form", (await f.ev(`location.pathname`)) === "/marketplace/create/item");
await sh(f, `r.querySelector('[data-act=help]').click()`); await sleep(200);
const help = await sh(f, `return r.querySelector('.sf-out').textContent`);
ok("? on a sell form explains the seller tools, not a search", /Price it/.test(help) && /Fill the form/.test(help) && !/Open a search/.test(help), help);

// Step 2: Ship from (settings, Selling). Nothing offered without one; with one, a button types it into the location box.
ok("no Ship from line without one in settings", await sh(f, `return r.querySelector('.sf-ship').hidden`));
await o.ev(`chrome.storage.local.set({shipFrom:'87106'})`); await sleep(1800);
ok("with a ZIP code in settings, Ship from is offered", (await sh(f, `const s=r.querySelector('.sf-ship'); return !s.hidden && s.textContent`) || "").includes("87106"));
await sh(f, `r.querySelector('[data-act=sf-ship]').click()`); await sleep(1200);
ok("its button types it into the location box", (await f.ev(`document.querySelectorAll('label input')[2].value`)) === "87106");
ok("…and the line goes once it's in", await sh(f, `return r.querySelector('.sf-ship').hidden`));
await o.ev(`chrome.storage.local.remove('shipFrom')`);
// The settings page: a ZIP code is kept, anything else isn't.
await o.ev(`location.reload()`); await sleep(1200);
await o.ev(`(()=>{const i=document.getElementById('shipFrom'); i.value='Albuquerque'; i.dispatchEvent(new Event('change'))})()`); await sleep(500);
ok("settings won't keep a Ship from that isn't a ZIP code", (await o.ev(`chrome.storage.local.get('shipFrom').then(x=>x.shipFrom ?? '')`)) === "");
await o.ev(`(()=>{const i=document.getElementById('shipFrom'); i.value='87106'; i.dispatchEvent(new Event('change'))})()`); await sleep(500);
ok("…and keeps a ZIP code", (await o.ev(`chrome.storage.local.get('shipFrom').then(x=>x.shipFrom)`)) === "87106");
// Step 3: from Sell something into the form. List on Marketplace keeps the plan (and the find, as Listed); the form's
// panel offers it, and Fill the form puts in the title, the list price, a description to finish and the ship-from.
await o.ev(`chrome.storage.local.set({shipFrom:'87106'})`);
const hp = await open(`chrome-extension://${EXT}/hub/hub.html?sell=pentax%20k1000`); await sleep(3500);
const links = await hp.ev(`[...document.querySelectorAll('#sell-out a.btn')].map(a=>a.textContent+' '+a.href)`);
ok("Sell something offers List on eBay and List on Marketplace", links.length === 2 && /List on eBay https:\/\/www\.ebay\.com\/sl\//.test(links[0]) && /List on Marketplace https:\/\/www\.facebook\.com\/marketplace\/create/.test(links[1]), links);
await hp.ev(`document.querySelectorAll('#sell-out a.btn')[1].click()`); await sleep(2500);
const draft = await hp.ev(`chrome.storage.local.get(['sellDraft','finds']).then(x=>({d:x.sellDraft, listed:Object.values(x.finds||{}).filter(f=>f.st==='listed').map(f=>f.t)}))`);
ok("…which keeps the plan for the form, and the find as Listed", draft.d?.t === "Pentax K1000" && draft.d.lp > 0 && /\[/.test(draft.d.d) && draft.listed.includes("pentax k1000"), draft);
const g = await open("https://www.facebook.com/marketplace/create/item"); await sleep(1500);
await sh(g, `r.querySelector('[data-act=tab]')?.click()`); await sleep(300);
ok("the form's panel offers it", /From Sell something: “Pentax K1000” at \$\d+/.test(await sh(g, `const d=r.querySelector('.sf-draft'); return d.hidden ? '' : d.textContent`)));
await sh(g, `r.querySelector('[data-act=sf-fill]').click()`); await sleep(500);
const vals = await g.ev(`[...document.querySelectorAll('label input, label textarea')].map(i=>i.value)`);
ok("Fill the form puts in the title, price, description and ship-from", vals[0] === "Pentax K1000" && vals[1] === String(draft.d.lp) && vals[2] === draft.d.d && vals[3] === "87106", vals);
ok("…says what it put in and to fill in the brackets", /Put in the title, \$\d+ as the price, a description and ship from 87106\..*\[brackets\]/.test(await sh(g, `return r.querySelector('.sf-out').textContent`)));
ok("…with its prices under the price box, no new lookup", /List at \$\d+/.test(await g.ev(`document.querySelector('.tirekick-sellhint')?.textContent || ''`)));
ok("…and the plan is used up", (await o.ev(`chrome.storage.local.get('sellDraft').then(x=>!x.sellDraft)`)) && await sh(g, `return r.querySelector('.sf-draft').hidden`));
await o.ev(`chrome.storage.local.remove('shipFrom')`);
// Step 4: check what the store filled in. Plain rules against your words, no AI; with the AI on, against the photo.
await o.ev(`chrome.storage.local.set({useAI:false})`);
const e = await open("https://www.ebay.com/lstng?draftId=2&mode=AddItem"); await sleep(1500);
await sh(e, `r.querySelector('[data-act=tab]')?.click()`); await sleep(300);
ok("AI off: no photo check button", await sh(e, `return r.querySelector('[data-act=sf-photo]').hidden`));
await sh(e, `r.querySelector('[data-act=sf-check]').click()`); await sleep(300);
const said = await sh(e, `return r.querySelector('.sf-check-out').textContent`);
ok("the category for cases disagrees with a camera's title, and nothing else", /One detail disagrees/.test(said) && /Category: Camera Cases, Bags & Covers\./.test(said) && !/Brand|Color/.test(said), said);
ok("…and it names the AI only as something you could add", /With an AI in settings/.test(said) && !/Your AI isn't used/.test(said), said);
ok("the check changes nothing on the form", (await e.ev(`document.getElementById('c1').selectedOptions[0].textContent`)) === "Camera Cases, Bags & Covers");
await o.ev(`chrome.storage.local.set({useAI:true, anthropicKey:'sk-ant-test', anthropicUrl:'http://localhost:1234'})`); await sleep(1800);
ok("AI on: Check it against my photo shows", !(await sh(e, `return r.querySelector('[data-act=sf-photo]').hidden`)));
// a photo just added to the form: the page's own preview (blob:)
await e.ev(`new Promise(res=>{const c=document.createElement('canvas'); c.width=300; c.height=200; const x=c.getContext('2d'); x.fillStyle='#222'; x.fillRect(0,0,300,200); c.toBlob(b=>{const i=document.createElement('img'); i.src=URL.createObjectURL(b); i.onload=res; document.querySelector('form').prepend(i)},'image/png')})`);
await sh(e, `r.querySelector('[data-act=sf-photo]').click()`); await sleep(2500);
const ai = await sh(e, `return r.querySelector('.sf-check-out').textContent`);
ok("your AI says the color doesn't match the photo", /doesn't match your first photo/.test(ai) && /Color: Silver\. Your photo shows a black body\./.test(ai) && /It sees: a black Pentax/.test(ai), ai);
await o.ev(`chrome.storage.local.set({useAI:false})`);
// eBay's real listing form (trimmed from a saved page, tests/fixtures/ebay-sell-real.html): the readers find its title,
// price box, category and item specifics (menu buttons, not text boxes), and its photos (background pictures).
await o.ev(`chrome.storage.local.set({useAI:false})`);
const re = await open("https://www.ebay.com/lstng?real=1&mode=ReviseItem"); await sleep(1500);
await sh(re, `r.querySelector('[data-act=tab]')?.click()`); await sleep(300);
ok("real eBay form: the words are the title's search words", (await sh(re, `return r.querySelector('.sf-q').value`)) === "Samsung DVD-N501 NUON Enhanced DVD Player", await sh(re, `return r.querySelector('.sf-q').value`));
await sh(re, `r.querySelector('.sf-form button').click()`); await sleep(3000);
await sh(re, `r.querySelector('.sf-cell button').click()`); await sleep(300);
ok("real eBay form: Use types into its price box", /^\d+$/.test(await re.ev(`document.querySelector('input[name=price]').value`)));
ok("real eBay form: the line sits under the price box", (await re.ev(`document.querySelector('input[name=price]').nextElementSibling?.className`)) === "tirekick-sellhint");
await sh(re, `r.querySelector('[data-act=sf-check]').click()`); await sleep(300);
const rsaid = await sh(re, `return r.querySelector('.sf-check-out').textContent`);
ok("real eBay form: its category and item specifics are read, and agree with the title", /Nothing of the (\d+) details/.test(rsaid) && Number(rsaid.match(/of the (\d+)/)?.[1]) >= 7, rsaid);
// a model number eBay got wrong: the check says so
await re.ev(`document.querySelector('button[name="attributes.Model"] .se-expand-button__button-text').textContent='Samsung DVD-N505'`);
await sh(re, `r.querySelector('[data-act=sf-check]').click()`); await sleep(300);
ok("real eBay form: a wrong model in the item specifics is flagged", /Model: Samsung DVD-N505\./.test(await sh(re, `return r.querySelector('.sf-check-out').textContent`)), await sh(re, `return r.querySelector('.sf-check-out').textContent`));
await o.ev(`chrome.storage.local.set({useAI:true, anthropicKey:'sk-ant-test', anthropicUrl:'http://localhost:1234'})`); await sleep(1800);
await sh(re, `r.querySelector('[data-act=sf-photo]').click()`); await sleep(2500);
const hits = await o.ev(`fetch("https://www.ebay.com/ebayimg-hits").then(r=>r.json()).catch(()=>null)`);
const rai = await sh(re, `return r.querySelector('.sf-check-out').textContent`);
ok("real eBay form: the photo check sends its first photo, at eBay's large size", /doesn't match your first photo|found nothing/.test(rai), rai);
ok("…fetched once from eBay's image host at the large size ($_57; the page itself shows $_2)", Array.isArray(hits) && hits.filter((x: string) => x.includes("$_57")).join() === "/00/s/FAKE0/z/fake0/$_57.JPG", hits);
// Fill the form: eBay's description box is hidden behind its own editor, so it's left alone (copied instead)
await o.ev(`chrome.storage.local.set({useAI:false, sellDraft:{t:'Samsung DVD-N501 DVD Player', lp:60, fp:45, d:'Samsung DVD-N501 DVD Player. Works as it should: [how you tested it].', at:Date.now()}})`); await sleep(1500);
await sh(re, `r.querySelector('[data-act=sf-fill]').click()`); await sleep(500);
const rv = await re.ev(`({t:document.querySelector('input[name=title]').value, p:document.querySelector('input[name=price]').value, d:document.querySelector('textarea[name=description]').value})`);
ok("real eBay form: Fill puts in the title and price, and leaves the hidden description box alone", rv.t === "Samsung DVD-N501 DVD Player" && rv.p === "60" && rv.d === "<p>A short description.</p>", rv);
c.close();
