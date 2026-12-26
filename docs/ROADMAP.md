# Tirekick roadmap

What's next for Tirekick: getting into the Chrome Web Store, making the no-AI features sturdier,
and briefs for new features. Voice, the rename plan and the security review are in
[REFERENCE.md](REFERENCE.md). Store listing text and images live in `store/`.

## Contents

- [Where things stand](#where-things-stand) (2026-10-22: each plan's state, and what waits on dabloonery)
- [Built for one person, reassessed for everyone](#built-for-one-person-reassessed-for-everyone) (2026-10-15)
- [Public beta launch](#public-beta-launch) (decided 2026-10-15: launch as a public beta before 1.0.0)
- [Honest low prices](#honest-low-prices) (2026-10-21: honest cheap listings marked as scams; the order of PRs)
- [Prices by version](#prices-by-version) (2026-10-27: a listing against sales of its own tier, generation and size)
- [After real use (2026-10-16)](#after-real-use-2026-10-16) (0.50.2 fixes, and design changes for dabloonery to pick)
- [Chrome Web Store: each upload](#chrome-web-store-each-upload)
- [Tirekick: making the no-AI features sturdier](#tirekick-making-the-no-ai-features-sturdier)
- [Tirekick feature briefs](#tirekick-feature-briefs)
  - [Brief 1: Alerts on saved searches](#brief-1-alerts-on-saved-searches) (dabloonery chose options 1 and 2; not built yet)
  - [Brief 2: Price history on saved items](#brief-2-price-history-on-saved-items)
  - [Brief 3: Offer helper](#brief-3-offer-helper)
  - [Brief 4: Stronger scam checks](#brief-4-stronger-scam-checks)
  - [Brief 5: More stores](#brief-5-more-stores)
  - [Brief 6: Sync and export](#brief-6-sync-and-export)
  - [Brief 7: Built-in browser AI](#brief-7-built-in-browser-ai) (first after the 1.0.0 launch)
  - [Brief 8: Price data beyond eBay sold listings](#brief-8-price-data-beyond-ebay-sold-listings) (plan; check first that it helps)
  - [Brief 9: More browsers](#brief-9-more-browsers) (Edge store, then Firefox, then desktop Safari; phones off the roadmap 2026-11-04, back as a phone web app 2026-11-28 (step 1a built); Firefox code built 2026-11-02; first run in real Firefox 2026-11-21 found and fixed why the panel never opened, now tested in Firefox in CI)
  - [Brief 10: More AI options](#brief-10-more-ai-options) (quality menu for every service)
  - [Brief 11: Side panel mode](#brief-11-side-panel-mode) (idea from the 2026-10-15 UI audit)
  - [Brief 12: Choose what Tirekick shows](#brief-12-choose-what-tirekick-shows) (2026-10-23: Without the AI, Scam check only, Everything; built 2026-10-23)
  - [Brief 13: Filters that set the store's own](#brief-13-filters-that-set-the-stores-own) (2026-10-23: price, condition and more set the store's filters; built, dabloonery to check on the real stores)
  - [Brief 14: Recall check](#brief-14-recall-check) (2026-12-10: check CPSC's public recall list for baby gear and other risky things; plan)

---

## Where things stand

*2026-10-22. Replaces the 2026-10-14 "Next steps" (the order of work then, and dabloonery's steps for the 0.40.0 live
check); those are in git history.*

| Plan | State |
|---|---|
| Chrome Web Store | Public beta live; the store has 0.58.0 (live since 2026-10-23). `main` is 0.59.0, the number of the next upload, and keeps it until then ([version numbers](#version-numbers)). Uploading it is dabloonery's call ([checklist](#chrome-web-store-each-upload)) |
| Scam checks and prices | [Honest low prices](#honest-low-prices) done (#57 to #82); layout guards, long-feed speed and an eval with the real prompts merged 2026-10-21 and 22; [prices by version](#prices-by-version) 2026-10-27 |
| Real-use fixes | The 2026-10-16 fixes reached `main` on 2026-10-22 (#84, [After real use](#after-real-use-2026-10-16)); recheck them on the real sites |
| Sturdier no-AI features | All 8 shipped ([summary](#tirekick-making-the-no-ai-features-sturdier)). Real saved eBay and Marketplace searches are fixtures since #90; listing, sold and category pages are still hand-made |
| Free parts of briefs 2, 3, 4 and 6 | Built in 0.37.0 to 0.40.0 (age and price moves, the offer helper, "Too cheap?" and same-photo marks, CSV export) |
| Open source | Apache-2.0 since 2026-10-22; the repository is public |
| Waiting on dabloonery | The four design picks in [After real use](#after-real-use-2026-10-16); tags that lead with words ([still to do](#still-to-do-in-this-round)) |
| Next to build | Brief 12 (choose what Tirekick shows) is built and Brief 13 (store filters) is being built; Brief 1 (alerts, options 1 and 2) is built (2026-10-28; dabloonery checks a notification in Vivaldi). Brief 5's Craigslist is built, opt in (2026-10-27, [status](#craigslist-built-2026-10-27)); OfferUp is next there. Brief 7 (built-in browser AI) is the first feature after 1.0.0 |
| More browsers | Firefox code and a zip for each browser built 2026-11-02 ([status](#firefox-built-2026-11-02)). 2026-11-21: first run in real Firefox (140 ESR and 160); two bugs kept the panel off every page and are fixed, and `tests/e2e/firefox.sh` now runs the Firefox zip in Firefox on every PR ([status](#firefox-run-in-firefox-2026-11-21)). dabloonery checks it in Firefox and Edge by hand before any upload to either store |
| Chat check | Built 2026-11-18 from the competitor audit, off by default: "Watch my Marketplace chats for scam lines" warns above a Messenger chat docked on a Marketplace page that asks for a verification code, money first, a payment trick, a courier or another app (`TKRules.chatSigns`). Read on screen only, never stored or sent. Tested on a hand-made chat box: dabloonery checks it on a real Marketplace chat, since Facebook's chat markup isn't in a fixture |
| Pause switch | Built 2026-11-02 ([below](#pause-switch)): one switch in the toolbar popup and in settings clears Tirekick off store pages and stops its scans; dabloonery checks it in Chrome and Vivaldi |
| Reseller sold price, AI off | Built 2026-11-02: a saved listing keeps the free typical price it resells for (`sold`, `ship`, `sa` on the saved record) whenever it's on screen with one, so Saved's workbench and the CSV net it without a scan; a scan's sold median still wins. Test: `tests/e2e/free.ts` |
| Reseller workbench | Being built from 2026-11-17 ([plan](#reseller-workbench)): Tirekick's own page as a reseller's bench that works without a store open. All four steps built 2026-11-17: the flip check, your own finds, Bought and Sold with profit totals, questions for the seller |
| Sell helper | Being built from 2026-11-27 ([plan](#sell-helper)): describe something you want to sell and get list, sell-fast and lowest prices from eBay sales, where to sell, a title and what to show. Steps 1 (the pricing rules), 2 (the Sell section on Tirekick's page, no AI), 2b (a Listed step on the workbench, for people selling their own things too) and 3 (name it from a photo, AI optional, never the price) built 2026-11-27 |
| What's new after an update | Built 2026-11-21 ([below](#whats-new-after-an-update)): a dot on the toolbar icon and a "New in this version" card in the popup and on Home, with a Turn on button for each new feature that's off. Tested in Chrome; dabloonery checks a real update (0.58.0 to 0.59.0) and the Turn on prompts in Firefox |
| Never done | A screen reader; sold-price lookups watched on real sold pages over time |

### Reseller workbench

*dabloonery, 2026-11-10 and 2026-11-17: flesh out the reseller workbench so it's sturdier on its own, outside the
stores' pages. Ideas from the 2026-11-17 competitor audit fit here: a "pay up to" price for the profit you want, a
copyable safety checklist with questions for the seller, and a clear Buy, Offer or Pass call. No phones.*

Each step is its own PR, on Tirekick's own page (`hub/`), and the website says what's new as it lands.

1. **Flip check** (built 2026-11-17): after a lookup, the most to pay to keep the profit you want once it resells
   on eBay at the typical price (fees, 40 cents, the shipping buyers paid, parts for this find), then with an asking
   price a plain Buy (at or under it), Offer $N (a friendly offer at it is at least 70% of the asking price) or Pass.
   The profit is the `flipProfit` setting ($20 to start), changed on the page or in settings (Judging).
   `TKRules.flipCall`; tests in `tests/unit/rules.test.mjs` and `tests/e2e/features.ts`.
2. **Your own finds** (built 2026-11-17): Add to workbench under the flip check keeps the find in the shared
   `finds` record (`TKShared.cleanFind`; in backups, capped at 200): the words, asking price, parts, a note and the
   typical price then. The page's Workbench lists them with their call and most to pay, worked out again from what
   was kept (no new lookup until you press a find's words). The same words again update that find.
3. **Bought and Sold** (built 2026-11-17): each find has Weighing up, Bought (paid starts at the asking price) or
   Sold (what it sold for), the profit it made or should make (`TKShared.findProfit`: fees, 40 cents and the typical
   shipping kept with it) and totals over the list (`TKShared.benchTotals`). Saved listings on the page go onto the
   workbench with To workbench, keeping their price, parts, note, free typical price and link (`k`, `u`). Remove takes a find
   off at once with Undo for ten seconds under the workbench (2026-11-28 audit). One workbench since 2026-12-22 (the
   2026-12-20 tester review found the panel's own Saved parts and notes drifting from the workbench's copy): in
   Reseller mode the panel's Saved offers To workbench under a listing, and once it's there shows and edits its find's
   parts and note (`TKShared.benchOf`, `findFromSaved`). Parts and notes an older version kept on saved listings move
   onto the workbench on update (storage version 6) and on restore (`TKShared.moveBenchNotes`); the saved-listings CSV
   reads them from the find. Test: `tests/e2e/bench.ts`.
4. **Questions for the seller** (built 2026-11-17): under the flip check, questions to paste into a message (asked
   to fit the thing: power and a photo of it on for anything that plugs in, `TKRules.sellerQuestions`) and a safety
   checklist for you (`TKRules.SAFETY`), each with a copy button; each find has Copy questions. Templates only.

### Sell helper

*dabloonery, 2026-11-27: take a picture of, or describe, something you want to sell, and Tirekick suggests prices and
other things. Desktop first, on Tirekick's own page; phones later (see "Phones" below Brief 9).*

The one rule: **every price comes from real eBay sales, never from a model's memory.** A confident wrong number is the
worst thing this could show. With no sales to go on it says so, and an AI's guess is never shown as the price. Where
Tirekick can't read the sales itself (the phone web app), the price is one you type from eBay's sales; an AI's
estimate may sit beside the box as a labeled hint with the sales a tap away, but it never fills the box or the prices
worked out from it (dabloonery, 2026-12-05).

How it works, on Tirekick's page beside the flip check:

1. **Say what it is.** Type a description (no AI needed), or later add photos and let the AI name it. Then settle the
   details that move the price (`TKRules.sellAsks`: model, storage, carrier lock, size, whether it works, what comes
   with it), listed as you type, before any price, because a 13 isn't a 13 Pro.
2. **The typical price** from the existing sold lookup with the settled words (pressed by you, paced and cached as
   today; version-aware through `TKRules.forVariant`). "It doesn't work" prices it at what broken ones sold for
   (`market.parts`), or says there weren't enough.
3. **Suggestions** (`TKRules.sellPrices`, `sellWhere`, `sellTips`, `sellTitle`):
   - **List at** (towards the dearer quarter of sales, 5 to 25% over typical, room for offers), **sell fast** (the
     cheaper quarter) and, with what you paid, **your lowest** (the least that keeps your profit after fees, 40
     cents and shipping: the flip check's sums backwards). Each says what you'd keep. Prices include shipping, as
     sold totals do. If your lowest is over the list price it says so plainly.
   - **Where to sell:** big things (`TKRules.bulky`) locally, priced for local pickup (`TKRules.localNet` for the fee in settings, `BULKY_LOCAL`);
     under $15 locally or in a lot; the rest on eBay shipped. Clothes and shoes also get Vinted (no seller fee).
   - **A title** in eBay's 80 characters, and **photos to take and things to say** (the buyer's questions answered).
   - **Add to workbench** as Listed, at the list price with the sell-fast and lowest prices, so the ledger tracks
     the sale.

Steps, one PR each:

1. **Pricing rules** (built 2026-11-27): `TKRules.sellPrices`, `nicePrice`, `sellWhere`, `clothes`, `sellAsks`,
   `sellTips`, `sellTitle`; tests in `tests/unit/rules.test.mjs`. No page yet.
2. **Sell section on Tirekick's page, no AI** (built 2026-11-27): the words with the details to settle listed as you
   type, Paid, "It doesn't fully work" (a lookup of broken ones' sales of its own, only when ticked) and "Local
   pickup only"; Price it runs the same `TKSold` lookup, cache and stats as the page's look-up, then shows the three
   prices with what each leaves you, where to sell, a title to copy, photos and what to say, and Add to workbench (as
   Bought). The profit is the flip check's `flipProfit`. Test: `tests/e2e/features.ts` against the fake eBay. The
   website says what's new. In the toolbar popup the section folds to its heading until opened, remembered in the
   page's own storage (`sellOpen`), so the workbench and Saved stay near (2026-11-27; test: `tests/e2e/tidy.ts`).
2b. **Listed, and selling your own things** (built 2026-11-27; dabloonery: "that might work also for those who aren't
   reselling but just simply selling"): the workbench goes Weighing up, Bought, Listed, Sold. Listed keeps the price
   it's listed at (`lp`, which you can change on the row) and the sell helper's sell-fast and lowest prices (`fp`,
   `lo`), all in `TKShared.cleanFind`. What you paid is optional: with nothing paid it's something of your own, and
   the row and the totals show what it brings in after fees (`TKShared.findNet`) rather than a profit
   (`TKShared.findProfit`, now `findNet` less what you paid). `benchTotals` counts listed ones and keeps the two
   apart (`got`, `own`, `heldGot`). The sell helper adds as Listed. Tests: `tests/unit/shared.test.mjs` and
   `tests/e2e/features.ts`. A local pickup sale is kept as one (`lc`): no fees, 40 cents or shipping come off what it
   brings in. The prices follow the profit you want and the fee in settings as soon as either changes.
3. **Name it from photos (AI, optional)** (built 2026-11-27): with the AI on and set up, **From a photo** in the Sell
   section takes a photo you pick (JPEG, PNG, WebP or GIF), shrinks it on the page to 1024 pixels on its long side
   and sends it once to the AI in settings through `nameItem` (behind `needsAI`, sharing the photo check's vision
   model through `visionText`). Nothing is kept. The answer only fills the words, with what it noticed and whether
   it's sure of the model (`TKShared.photoName` takes any price or link out of it); you check them and press Price
   it, so the price still comes from eBay sales. Tests: `tests/unit/shared.test.mjs`, `tests/e2e/features.ts`
   (fake AI) and `tests/e2e/ai-off.ts` (nothing sent with the AI off). Privacy policy, `store/LISTING.md` and the
   security review say so.
4. **Phones:** Sell something on the phone web app (Brief 9, "Phones", step 2a built 2026-11-28); step 2b (built
   2026-11-30) adds your own AI there: a price estimate shown as a labeled hint beside Sells for, never put in it
   (changed 2026-12-05), with eBay's sales a tap away, and From a photo.

Accuracy risks and what answers them: the wrong version (the settle step), thin or mixed sales (version rules, "few
sales, a rough guide"), condition a photo can't show (prices are for a working one unless you say it isn't), clothes
(size and brand drive the price, eBay's sales are noisy: show the range).

### On the stores' sell forms

*dabloonery, 2026-12-07, after listing on Marketplace and eBay: the panel opened on Marketplace's create page with only
buyer tools. Wanted: a price from eBay sales next to the price field, a warning when eBay's autofill disagrees with the
photos, a saved default ship-from, and a way to send listing data straight into the forms.*

One seller flow rather than more pieces: **Sell something** on Tirekick's page plans it (prices, title, what to show)
and keeps it on the workbench as Listed; on the store's own form the panel picks it up, puts it in the form when you
press, and checks what the store filled in. The sell helper's rule holds: every price from real eBay sales. Nothing is
ever submitted, and no field changes until you press. No new permissions: the forms are on www.ebay.com and
www.facebook.com.

Steps, one PR each:

0. **Know the sell forms** (built 2026-12-07): `pageType` is `"sell"` on eBay's listing form (`/sl/…`, `/lstng`) and
   Marketplace's create and edit pages (they used to read as results and get scanned); Your listings
   (`/marketplace/you/selling`) is `"other"`. There the panel shows a seller's note instead of the buyer's tools, and
   its button opens Sell something with the form's title (`TK.sellTitle`, through `TK.formField`, which finds a field
   by its label rather than class names) and prices it (`hub.html?sell=`). Test: `tests/e2e/sell.ts` (hand-made forms
   until saved real pages replace them).
1. **A price beside the price field** (built 2026-12-07): Price it in the panel (words from the form's title until
   you change them) runs the same lookup, pace and cache, and shows List at and Sell fast (`TKRules.sellPrices`, the
   fee and profit from settings) with Use, which types the price into the form's price box (`TK.fillField`: the
   browser's value setter and input/change events, so React sees it). A line just under the price box
   (`.tirekick-sellhint`) has the same two, placed again if the page redraws its form.
2. **A Selling group in settings** (built 2026-12-07): fees and the profit you want moved out of Judging, and a
   ship-from ZIP (`shipFrom`, 5 digits or ZIP+4, `TKShared.cleanSetting`). On a sell form with an empty or different
   location box, the panel offers to put it in.
3. **From the sell helper into the form** (built 2026-12-07): List on eBay / List on Marketplace in Sell something
   open the store's form (eBay at `/sl/prelist/suggest`), add the find as Listed and keep the plan for a day
   (`sellDraft`: title, list and sell-fast prices, `TKRules.sellDescription` with [brackets] to fill in). On the
   form, Fill the form puts in the title and price, and the description and ship-from where those boxes are empty
   (the description is copied instead where there's no plain box, as on eBay's editor). The prices stay under the
   price box with no new lookup.
4. **Check what the store filled in** (built 2026-12-07): `TK.formDetails` reads the form's other labeled fields;
   `TKRules.detailClashes` warns, with no AI, of a different storage size, a model number your words don't have while
   they have another, or an accessories or parts category for the thing itself. With the AI on, Check it against my
   photo sends the form's first photo (a store image address, or the page's preview made into a JPEG) with those
   details to `checkDetails` (behind `needsAI`), which lists what the photo contradicts. Only warnings: nothing on
   the form changes. Privacy policy, `store/LISTING.md` and the security review say so.

Checked on real eBay forms (three saved "Revise your listing" pages, 2026-12-07; trimmed into
`tests/fixtures/ebay-sell-real.html`): the title and price boxes have plain labels ("Item title", aria-label "Item
price"); the category is a button (`categoryId`) with its path under it; each item specific is a menu button named
`attributes.<Name>` showing its value; photos are background pictures (`uploader-thumbnails-ux__image`, small sizes,
so the photo check asks for `$_57`); the description's box is hidden behind eBay's own editor, so Fill copies the
description instead; there's no item location box on the form, so Ship from isn't offered on eBay. Model numbers
like DVD-N501 count as numbers.

Checked on Marketplace's real create page (2026-12-08): the seller note shows, no buyer tags, Price it works; the form
has Title, Price, Category, Condition and Description, no location box, so Ship from isn't offered there either.
Fixed after it: Marketplace is priced as a pickup sale (no eBay fee or shipping) in the panel and in Sell something's
List on Marketplace plan; the line under the price box adds its own styles and goes below Facebook's clipping field
boxes; no Buyer/Reseller switch on a sell form; ? explains the seller tools; when Price it disagrees with a Sell
something plan for the same thing, the panel says why and offers the plan's price.

### What's new after an update

*Asked for 2026-11-21 (dabloonery): make it easier to notice that an update arrived and that it brought things to
opt in to. New features ship off, and anything needing the browser's OK is an optional permission so an update never
disables Tirekick, which also means nobody finds them.*

- **The list:** `TKShared.NEW_FEATURES` in `lib/shared.js`, each with the version it first reaches the store in
  (`since`), the setting it turns on, what the browser has to allow (`ask`: an opt-in store's hosts, or a permission
  such as notifications) and a setting it needs (`needs`: auto scan is only listed with the AI on). **Add a feature
  here when it ships off by default.** 0.59.0 lists the chat check, Craigslist, great-find notifications and auto scan.
- **On update** (`runtime.onInstalled`, reason `update`, from an older version; a folder reload of the same version
  doesn't count): `noteWhatsNew` keeps the ids of the features since the old version in `whatsNew`, merged with any
  not yet dismissed. Nothing opens by itself.
- **Cue:** a dot on the toolbar icon (a number for alerts wins) and a line in its tooltip, until the card has been on
  screen (`whatsNewSeen`). On a store page the icon opens the panel on Home while the card is unseen.
- **Card:** "New in this version" at the top of the popup and Tirekick's page, and on the panel's Home, listing the
  features still off, each with Turn on. On Tirekick's page the button asks the browser right in the click (no await
  before `permissions.request`, which Firefox needs); a store page's panel can't ask, so there it says "Turn on in
  Tirekick" and opens the page. If the browser's question closes the popup before it hears back, the background
  turns the setting on when the permission arrives (`whatsNewAsked`, `finishOptIn`). Got it puts the card away; it
  also goes once everything on it is on, wherever that happened.
- **Also new:** the big things an update brought that are on already (`TKShared.ALSO_NEW`, by `since`; 0.59.0 lists
  the workbench and flip check, Sell something and the pause switch) go under the features to turn on, so an update
  from the store's 0.58.0 hears about them too (2026-11-28 audit). Add an entry when a big feature ships on.
- Test: `tests/e2e/whats-new.ts`; `newFeatureIds` and `pendingFeatures` in `tests/unit/shared.test.mjs`.

### Pause switch

*Asked for and built 2026-11-02 (dabloonery): "a toggle to turn off the scans and stuff that populate the screen",
to clear visual space without going to the browser's extensions page.*

- **Where:** a switch at the top of the toolbar popup (and of Tirekick's own page), and "Pause Tirekick on store
  pages" in settings (On the page). Both are the one setting `paused` (off by default). On a store page the icon
  opens the panel rather than the popup, so the panel has a pause button in its header, and the icon's right-click
  menu has "Pause Tirekick on store pages" as a checkbox, on any page (2026-11-28 audit).
- **Paused:** the page scripts stop loading on store pages, panels already open take themselves and their card
  tags off at once (no reload), and nothing is scanned, so your AI isn't used there: a scan under way is called
  off, and the right-click photo check goes from the menu. The toolbar icon goes gray and its tooltip says paused;
  clicking it on a store page opens the popup, where the switch is. Settings' banner says paused, with a button
  to turn it back on (2026-11-02 audit).
- **Still works:** Saved, look-ups, Home and settings. "Check my saved searches" still runs: you pressed it, so
  the searches it opens show Tirekick (only those tabs). Open tabs don't raise alerts while paused, since nothing
  reads them.
- **Turned back on:** the panel loads into the store tabs already open, again without a reload.
- **Not in a backup:** restoring one never pauses Tirekick, or turns it back on, behind your back.
- Test: `tests/e2e/pause.ts`.

### Version numbers

PRs #13 to #22 all shipped as 0.36.0, and an older pre-rename build (`second-look-0.36.1.zip`) carries a higher
number. From 0.37.0 to 0.57.0, CI failed a pull request that didn't raise the version. Since 2026-10-21 (dabloonery) the
version stays put between Chrome Web Store uploads, and CI only fails one that lowers it (`deno task version-check`).
The store went from 0.50.0 straight to 0.58.0 that way. Since 2026-10-28 (dabloonery) `main` carries the number the
next upload goes up as, so a build loaded unpacked can be told apart from the store's: 0.59.0 now, kept however many
PRs merge first. After each upload it moves one step (0.59.1, 0.59.2), never once per PR.

### Open source (decided 2026-10-14, done early on 2026-10-22)

dabloonery agreed: license Tirekick under **Apache-2.0** and make the repository public at the 1.0.0 store launch. The
repository went public with the beta, and on 2026-10-22 dabloonery chose to switch the license then too, rather than
wait for 1.0.0.

- [x] Scrub personal paths from the docs (the home-folder path in REFERENCE's rename notes, removed in 0.37.0).
- [x] Replace `LICENSE` with Apache-2.0 and update README's "License and disclaimer" (the font stays under the OFL;
      the disclaimer and trademark note moved to `NOTICE`, which ships in the store zip). 2026-10-22.
- [x] Personal email and name in the commit history: rewritten 2026-10-23 (dabloonery's call). Every commit is now
      by dabloonery (GitHub noreply address) or Claude, and messages and old files say dabloonery. A backup bundle of the
      old history is on dabloonery's computer. GitHub's closed-PR refs still point at the old commits until GitHub
      Support purges them.
- [x] Check again that no keys, tokens or private details are in the files or the history (2026-10-22: a pattern
      search of every commit found no API keys, tokens or private keys).

The name, alongside it:

- [ ] Use "Tirekick™" where the name first appears in the README, the store listing and the website (™ needs no
      registration).
- [ ] Before launch, run a clearance search for "Tirekick" and "Tire Kick" in software: USPTO (classes 9 and 42),
      the Chrome Web Store, and app stores.
- [ ] Around the open-source launch, file a USPTO registration in class 9 (dabloonery).

### Brand over personal name

*Added 2026-10-15 (dabloonery: "remove my name and info where possible and replace with tirekick.app or Tirekick").
dabloonery isn't hiding that they made Tirekick; the brand should simply be what people see.*

Audit of both repos and the accounts around them:

| Where | What shows now | Status |
| --- | --- | --- |
| `NOTICE`, README "License and disclaimer" | was "dabloonery", then "The Tirekick authors" (0.42.2) | 2026-10-23: "dabloonery and the Tirekick authors"; credits use the dev name dabloonery (dabloonery's choice) |
| `store/LISTING.md` homepage | was the GitHub repo | Done in 0.42.2: `https://tirekick.app` |
| `manifest.json` `homepage_url` | was the GitHub repo | Done in PR #30: `https://tirekick.app` |
| Code comments (`rules.js`, `theme.js`, `panel.js`) | a personal name | Done in 0.42.2 |
| Website repo `tirekick-site` | "© 2026 Tirekick™", support@tirekick.app, no personal details, commits by Claude and GitHub noreply addresses only | Clean (rechecked 2026-10-23) |
| Store listing, privacy policy, site contact | support@tirekick.app | Clean, once the mailbox forwards |
| Main repo commit history | was a personal email on 25 early commits and a first name in messages and files | Rewritten 2026-10-23; old PR refs remain until GitHub Support purges them |
| GitHub owner `dabloonery` | in both repo addresses and as the author of every merge | dabloonery, step 2 |
| Chrome Web Store publisher name and contact email | not set yet | dabloonery, step 3 |
| Internal notes (`AGENTS.md`, this file, `REFERENCE.md`, `store/SECURITY-REVIEW.md`, code comments) | a first name as the decision maker | Done 2026-10-23: "dabloonery" |

Steps for dabloonery, in order. None of these can be done from the project, and steps 1 and 2 can't be undone:

1. ~~**Commit history**~~ Rewritten 2026-10-23 with git filter-repo and force-pushed (backup bundle kept). Left to do,
   optional: ask GitHub Support to remove cached views and dangling commits for this repo, which clears the old
   commits still reachable from closed PRs. For new commits, keep GitHub's "Keep my email address private" and
   "Block command line pushes that expose my email" on, and use the noreply address as `git config --global user.email`.
2. **GitHub owner (recommended: a free "tirekick" organization, not a second account).** An organization
   you own keeps one login (no second password or two-factor setup), GitHub redirects the old addresses,
   and your personal account only shows if someone opens the members list (set your membership to
   private) or your own commits. A second personal account would mean juggling two logins and SSH keys,
   and its name would still show on every commit made from it. Steps, best done after the open PRs merge:
   1. On github.com, your picture, "Your organizations", "New organization", the Free plan, name `tirekick`
      (if taken, `tirekick-app`). In the organization's People page, set your membership to Private.
   2. In each repo (`tirekick`, then `tirekick-site`): Settings, General, Danger Zone, "Transfer", choose
      the organization. Issues, PRs, stars and history move with it.
   3. Site: in `tirekick-site`, Settings, Pages, check the custom domain still reads tirekick.app (re-enter
      it if blank) and that "Enforce HTTPS" is on. The Cloudflare DNS records don't change for a custom
      domain, but if a record points at `dabloonery.github.io`, change it to `tirekick.github.io`.
   4. Claude: install the Claude GitHub App on the new organization
      (github.com/apps/claude/installations/select_target, pick `tirekick`, allow both repos). Then in
      this project's settings, under repositories, remove the old `dabloonery/...` entries and add
      `tirekick/tirekick` and `tirekick/tirekick-site`, and reconnect GitHub at
      claude.ai/connect-github if asked. Tell Claude when it's done so it can check access.
   5. Your computer: in your local clone run
      `git remote set-url origin https://github.com/tirekick/tirekick.git` (the old address keeps working
      through the redirect, but this is cleaner).
   6. Claude, in the next PR: update the `dabloonery` links left in the docs and `site/README.md`.
3. **Chrome Web Store account (recommended: publisher name "Tirekick").** In the developer dashboard's
   Account page, set the publisher display name to "Tirekick" and the contact email to support@tirekick.app
   (it must be verified, so set up forwarding first). Stay a non-trader, which keeps a home address off the
   listing; a trader account would show an address and phone number.
4. **Email and domain.** Finish support@tirekick.app forwarding in Cloudflare Email Routing. Replies sent
   from your own mailbox show your personal address; to reply as support@tirekick.app, add it as a "send as"
   address in your mail app or use a mailbox on the domain. Cloudflare hides the domain owner's details in
   WHOIS by default; check that it does for tirekick.app.
5. ~~**Internal notes**~~ Done 2026-10-23: the files say "dabloonery" instead of a name, so the repo carries no names.

---

## Built for one person, reassessed for everyone

*2026-10-15, from dabloonery: several features were made for dabloonery's own testing and taste. Each was looked at again for
everyday buyers (the main audience) and resellers. dabloonery's calls are marked; Claude went ahead on its recommendation
for each, one PR per change.*

| What | Was | Call | Where |
|---|---|---|---|
| "What you use" counters on Home | Made to see which features dabloonery used | **Removed.** Only the scan and typical-price counts stay (they drive the first-run checklist and the mode hint) | 0.44.0 |
| Copyable questions for the seller | Part of every analysis | **Removed** (dabloonery: redundant). The AI no longer writes them, so an analysis costs a little less | 0.44.0 |
| AI spending | A Home tile, a 30-day chart, the footer, a settings section near the top | **Kept, quieter** (dabloonery). No Home tile; the chart only once something was spent; the footer amount only with a paid service; settings moved it down and folded it | 0.44.0 |
| Default "What you're into" | Retro tech, consoles and homebrew (dabloonery's taste) for everyone | **Blank by default.** An install already using the old default keeps it (storage upgrade 2) | 0.44.0 |
| Homebrew line in an analysis | One sentence on a modding scene | **Removed**: it only fits a few consoles | 0.44.0 |
| Footer model menu | Shown with "No AI yet" before any AI | **Hidden until an AI is set up** | 0.44.0 |
| Listings per request, storage used | In the main settings and on Home | **Advanced fold** in settings; the storage line moved under Backup | 0.44.0 |
| Getting started | "Connect a model" first | **AI last and optional**: look at a search, check the typical price, save, then add an AI if you like | 0.44.0 |
| "Check this page" | Copies a report when a page can't be read | **Kept**: it's how strangers can report a broken store page | |
| Reseller mode, repair notes | Already quieter since 0.42.0 | **Kept** as is | |

### Still to do in this round

1. ~~**Before a scan**~~ (0.45.0): a free "Typical price" on a card's hover, from that listing's own title; with no
   AI set up, the free price check is the panel's main button and the AI note is a quiet card after it. Not automatic
   when a page opens (Ground rules: nothing fetched you didn't ask for).
2. **Scores, in two parts**: mostly done another way (revised 2026-10-21). The aim was a price verdict and a fit
   verdict that can't contradict each other. The price side already wins where they disagree (`TKRules.priceVerdict`,
   0.41.0), and since 0.53.0 the scan and Analyze prompts start from the cards' own price lines (`PRICE_BANDS` in
   `background.js`, the same as `TKRules.priceWord` and `TOO_CHEAP`, checked by a unit test) and are told the free scam
   signs, so the AI's word moves away from the card's price word only for what it read. A separate "Fit" field
   would cost a second judgment per listing in every scan and needs real listings to tune, so it isn't planned.
   *Still open, after dabloonery's live check:* tags that lead with the words and move the number into the reasons.
3. ~~**Broad words and category pages**~~ (0.45.0, `TKRules.broadQuery`): no page-wide comparison against a category ("Electronics"): Tirekick says the
   words are too broad, and each listing gets its own typical price from its title. When no lookup can be made
   (eBay blocks it, too few sales, turned off) the card says so and why, with a link to eBay's sold listings.
4. ~~**Audit and clean-up**~~ (0.46.0): "·" separators dropped where color or weight already parts the words
   (dabloonery, 2026-10-15): a verdict in color is followed by a space ("Fair price ~$45 below the typical price ($116)"),
   a chip's lead word is bold ("**Good price** $53 below typical"), lists of numbers use commas, "Filter (2)". Kept
   where nothing else separates the parts (model menu entries, saved-row details). The panel's own copy of the
   spending summary now uses `TKShared.usageSummary`.
5. ~~**Holistic review**~~ (0.47.0, before the beta):
   - Settings open on what works without an AI: On the page, Filters, then **AI scores** (optional), Judging,
     Spending, Backup. With no AI chosen the banner says "Ready: price checks and scam marks", not "One step left".
   - The panel's AI buttons open Settings at AI scores; the budget link at Spending; a storage error at Backup.
   - On a results page the "Scores are optional" card comes after the typical price, not before it.
   - Home's getting-started steps that are done shrink to their title.
   - Fixes: "Unhide all" cleared a shared record with a direct write (now `storeEdit`); "Open it" on a listing
     that scrolled away now goes through `safeUrl`; a storage error pointed at Home for storage use (now in Settings).
   - Checked and fine: no dead functions or unused message handlers, no stray `console.log`, the 1-second
     page tick is cheap when nothing changed.
   - Left as is: `content/panel.js` is 4,400 lines; splitting it is worth doing after launch, not before.

## Public beta launch

*2026-10-15. dabloonery decided to launch on the Chrome Web Store as a **public beta** instead of waiting for 1.0.0.
Nothing is submitted until dabloonery says so.*

**What "beta" means here.** The store has no beta switch, so the label is in the words: the summary (the
manifest's description) starts with "Beta.", and the description opens with a short beta note asking for
feedback at support@tirekick.app. The name stays **Tirekick**, so nothing needs renaming when the beta ends.
The version stays 0.x during the beta; **1.0.0** marks the end of it, and the open-source step
([Open source](#open-source-decided-2026-10-14-done-early-on-2026-10-22)) was done during the beta (2026-10-22).
Distribution is **Public**, all regions.

**Gates, in order.** Each must be done before submitting:

1. [x] The open PRs merged: #32 (logo, 0.43.0), #33 to #35 (built-for-one-person cleanup, typical price per
   listing, panel tidy; 0.44.0 to 0.46.0).
2. [x] Security item L1 (links through `safeUrl`, 0.37.0) and the review pass's L1 copy fix (0.40.2).
3. [x] The listing marked Beta (`store/LISTING.md`, manifest description), 0.48.0.
4. [x] **The holistic review** (dabloonery, 2026-10-15: "don't forget the holistic review"): done in 0.47.0 (PR #37).
   Its findings are under [Built for one person, reassessed for everyone](#built-for-one-person-reassessed-for-everyone).
5. [x] **dabloonery's real-site check** on eBay and Marketplace in Vivaldi ("For dabloonery, in order", step 3), and
   real captures for screenshots 1 to 3 (eBay search, eBay listing, Marketplace), cropped and with personal
   details removed in 0.49.1. The check turned up three fixes, also in 0.49.1: no dollar gap for placeholder or
   far-off prices, the off-site chip cleared when the AI calls the contact harmless, and a shorter, honest pause
   when eBay's sold-price answer just looks odd. Recheck those on the real sites.
6. [x] **dabloonery's accounts:** non-trader status in the developer dashboard (recommended: it keeps a home
   address off the listing), support@tirekick.app forwarding, and the contact email verified.
7. [x] **Site:** tirekick.app on HTTPS (done 2026-10-15) with `/privacy` loading, ready to publish the same day with the store
   link in place of `STORE_LISTING_URL` and a matching "Beta" mention.
8. [x] The store build is exactly **0.50.0** (dabloonery, 2026-10-15); pre-launch changes stay 0.49.x. `deno task test` green, `deno task pack`, the packed zip loaded unpacked and clicked through.
9. [x] **dabloonery's OK to submit.** Done: 0.50.0 is live on the store as a public beta (by 2026-10-21).

**During the beta.** Feedback comes from strangers only (dabloonery doesn't want to involve people they know): the
support address and, if dabloonery wants, one forum post (r/Flipping or r/eBay). Fixes ship as 0.x updates through
the store. The beta ends at 1.0.0, when the label comes off.

### Launch outreach (draft, 2026-10-16: dabloonery picks; nothing is posted without dabloonery)

Decided so far: no promotion plan, strangers only (never people dabloonery knows), no ads. This is a menu, smallest first.
Each post goes up from dabloonery's own account, after dabloonery reads that community's current rules on self-promotion
(many subreddits allow it only in a weekly thread, or only from accounts that take part otherwise).

1. **One beta post, one community** (recommended first). r/Flipping or r/eBay: whichever allows it under its
   rules that week. Ask for feedback, not installs. Draft:
   > **I built a free browser extension that tags eBay and Marketplace listings as fair price, overpriced or
   > likely scam: looking for beta feedback**
   > It reads the search page you already have open and marks each listing against what the item actually sold
   > for, plus common scam signs (codes in titles, "contact me outside the site", prices far below sold). It
   > never logs in, clicks or messages anyone. The core features work without any AI; an AI is optional if you
   > want a closer read of one listing (you bring your own key, or run a local model). Chrome and Vivaldi, desktop
   > only. It's a beta, so I'd like to hear what it gets wrong: support@tirekick.app or here.
   > [store link] · [tirekick.app]
2. **A second community a week later**, only if the first went well: r/Frugal (buyer side, strict on
   promotion) or a deal-hunting forum that allows tool posts. Same draft,
   buyer-first.
3. **Answer, don't advertise.** When someone asks "is this a scam?" or "what's a fair price?" in those
   communities, a plain answer with a link where it truly helps. Slow, but it's how small tools get trusted.
4. **Product directories**, low effort, no audience pressure: AlternativeTo, and later Product Hunt at 1.0.0 (a
   beta launch there spends the one launch day early).

**Paid ads: not at beta.** A beta wants a few dozen people who write back, not hundreds of quiet installs, and
ads bring the quiet kind. Reddit and Google ads would cost money per install before the listing has any ratings,
which is when installs convert worst. Revisit at 1.0.0 with ratings in place, a small test budget (say $50) and
one clear audience (eBay buyers).

### Promotion plan, first month (2026-10-21: the beta is live and the repo is public)

One step a week, from dabloonery's own accounts, strangers only, no ads, nothing automated. Read each community's
self-promotion rules first. Lead with buyers ("good price or scam?"); keep reseller wording neutral; never list
AI brands. Claude drafts each post on request; dabloonery edits and posts.

| Week | Where | Angle |
|---|---|---|
| 1 | r/Flipping (or its weekly self-promo thread) | The beta post above: ask for what it gets wrong |
| 2 | r/Frugal or a deal forum that allows tool posts (Slickdeals' tech forum) | Buyer first: spot scams and overpriced listings before you buy |
| 3 | Open-source side: r/chrome_extensions, r/SideProject, and a "Show HN" | Free, open source (Apache-2.0), works on the page you're on, keeps data in your browser |
| 4 | r/eBay (if rules allow) + AlternativeTo listing | Same beta post; directory entry is a one-time form |

Every week: answer "is this a scam?" / "fair price?" questions where a link truly helps (step 3 above), read new
reviews and support mail, and note installs from the store dashboard. If a week's post goes badly, skip the next
one and fix what people said first. Product Hunt waits for 1.0.0.

**Watching how it goes:** the store dashboard's installs and uninstalls (weekly), the reviews on the listing, and
the support mail. One post per community; never reply to criticism defensively; fixes ship as 0.50.x.

---

## Honest low prices

*2026-10-21, after an audit of the whole scam pipeline (dabloonery: "go").* Honest listings priced far under typical were
marked as scams with no way out: before a scan, under 55% of the typical price is a warning whatever the title says, and
after a scan the price check (`TKRules.priceVerdict`) overruled the model every time, Analyze included. In the eval's
new group of 28 honest cheap listings (`CHEAP` in `tests/eval/cases.mjs`), 19 of the 20 that say why they're cheap (a
flaw, missing parts, a lock, a cheaper version) were still a warning after a scan.

**Decided (dabloonery, 2026-10-21):** the model's reason for a low price can beat the price check, for scans and Analyze.
This refines the 0.41.0 rule ("when the score and the price disagree, the price check wins"): it still wins against
praise, but a flaw, missing parts or a different model, named by the model, counts. "Moving sale" never does: scammers
write it too.

The order, one PR each, every one measured by `deno task eval` with the scam numbers beside the honest ones:

1. [x] The eval: 28 honest cheap listings and 10 scams that give the same excuses.
2. [x] One set of facts for the card, the scan and Analyze. The bait share sent to the model was worked out from the raw
   card, without the for-parts, missing-word and pickup facts, so a for-parts listing at 34% went to the model as "the
   usual bait"; Analyze judged its verdict with no card facts at all.
3. [x] Stated reasons read for free (`cheapReason`): flaws, missing parts, locks, cheaper versions. Never Likely scam on
   price alone when the card says why.
4. [x] The too-cheap line from where real sales end (the cheapest tenth), and no Likely scam on price alone from a
   reference with a wide spread.
5. [x] A fixed seller sign for "cheap plus a seller warning is Likely scam" (0.54.x), not the user's own rating setting.
6. [x] The model says why a low price is low (`cheapWhy`), and the price check accepts a flaw, missing parts or a
   different model.
7. [x] Platforms: established eBay sellers (eBay's guarantee), and Marketplace sellers who don't pay eBay's fee.
8. [x] Display: the reason on the card, what would clear a mark, and where a price warning sorts.
9. [x] Optional: the eval with the real prompts, when an API key is set (never in CI). First run (2026-10-22, Haiku):
   every scam stayed a warning, but 4-5 of the 31 honest cheap listings were flagged because the prompt's 55% rule
   ignored what the price check had cleared (a pickup seller, an established eBay seller, sales that go that low). The
   rule now applies only beside the price check's own "the total is N% of the typical price" note: 29-31 of 31 over
   five runs, scams 11 of 11.

## Prices by version

*2026-10-27, from an outside architecture review dabloonery brought in (its "Blueprint 1").* A search that names no
version ("nintendo switch", "iphone 13") gets every version in its sales: Lites at $95 beside OLEDs at $250. One median
for all of them made an OLED at $235 "Above typical", a plain Switch at $199 "Fair price" and an honest Lite "Check
first" (saved by `cheapReason`'s "cheaper version" only after the warning).

Built (#132, widened the same day at dabloonery's ask "more than just a switch"): `TK.summarizeSold` groups the sales
on three axes (`TKRules.versionOf`): a tier word (`TKRules.TIER_MODIFIERS`: lite, oled, mini, pro max, tool only,
digital edition…), a generation ("2nd gen", "gen 2", "v2"), and a storage size (16GB or more; a title naming several
sizes or generations, "5th 6th 7th Generation", counts as none). Each group with 8+ sales and a spread worth trusting
keeps its numbers (`market.variants`, keyed "tier/generation/size" with "*" for any). `TKRules.forVariant` (run by
`forPickup`, so everywhere a card is priced) tries the listing's whole kind, then any size, then any generation, then
falls back to the whole market as before; a listing that doesn't say its generation or size is compared with any.
A tier the search names, or one over 60% of sales have ("20V Max" on DeWalt drills), is the thing itself; a search that
names a size turns sizes off. The chip's hover says which sales it used, and the version stops counting as the reason a
listing is cheap once it's compared with its own kind.

Eval: 14 labeled listings on "nintendo switch", "iphone 13" and "airpods pro" searches, all as labeled; against the one
median 13 of them came out wrong (an OLED at $235 "Above typical", a Pro Max at 38% unmarked). On the real saved "ipod
classic" page (asking prices, not sales), 5th generation 30GB ones sit at $100 against $140 for the whole page.

Read better (2026-10-27 review): tier words that name something else don't count ("Pro Seller", "Pro Controller
Bundle", "Max Battery", "Plus Carrying Case"; "plus" is a version only after a model number, and "S21+" is a Plus). A bare
number right after the search's name, a tier word or "series" is the generation ("Nintendo Switch 2", "Meta Quest 3",
"AirPods Pro 2", "iPad mini 6"; up to 20, not a count of games or a screen size before the chip), so Switch 2 sales no
longer lift the plain Switch's typical price; the name word is kept in `_same` as "@switch", and a typical price saved
before reads as it did. A V number is a revision, kept apart ("v 2": a Switch V2 isn't a Switch 2). A search ending in
a number ("iphone 13") has that generation as the thing itself, so iPhone 14 sales that eBay mixes in stand apart.
Eval: 4 new listings, 3 of them wrong before.

The AI sees the same numbers: a scan's line for a listing compared with its own version says "for its version (lite:
$95, 14 sales)", the reference says the sales mix versions, and Analyze gets the version's numbers.

Thin versions: one lookup has 60 sales at most, and after best offers, lots and parts a version often has 5 to 7. Those
count now when they sit close together (`TK.VARIANT_TIGHT`: the middle half within 1.5x), as "fair". A listing whose
tier or generation still has too few is compared as before, and the price hover says so ("every version together (too
few “lite” sales to go on alone)", `variantMissing`).

Left: sold pages are still hand-made fixtures, so how often real lookups have enough of a kind is unmeasured. Settings'
"Copy a usage summary" (`TKShared.usageReport`, counts only, never sent) now says how many saved lookups split by
version and how many versions came from 5 to 7 sales, for anyone who wants to share it. A version with too few sales now uses a narrower lookup from earlier the same day
("switch lite" for a Lite on a "nintendo switch" page, at least 5 sales, every word of it in the title), again with no
new lookup; the price hover says so.

Chips and model years (2026-11-02): an Apple chip ("M1", "M2 Pro", only in a title that names a Mac or an iPad) or a
model year (1990 to 2039, not "2000 mAh" or a range) is the generation when the title names no "2nd gen" or "v2"
(`TKRules.chipOf`, `yearOf`, `generationOf`), so a "macbook air" search no longer puts 2017 Intel Airs at $160 beside
M3s at $800. A chip comes before a year (an M1 and an Intel Air were both 2020), a series number before a year ("Apple
Watch Series 7 2021"), and a Mac's or an iPad Pro's number is its screen, not a model ("MacBook Air 13 2017").
Eval: 6 new listings on a "macbook air" search; against the one median 4 of the 5 honest ones were wrong (a 2017 Air
"Great price", an M2 and an M3 "Above typical") and the M3 bait would have cleared after a scan. Also fixed: a scan's
note on a listing's version sent "gen 2" to the AI as "gen, 2". Not an axis yet: colors.

Phones (2026-11-02): a phone's model is its generation in any search, read only in a title naming the line
(`TKRules.phoneModelOf`): "iPhone 13", "iPhone XR", "iPhone 6s", "Pixel 7" and "Pixel 7a" (the cheaper one, kept apart
from the 7), "Galaxy S21", "S10e", "A54", "Note 20", "Z Fold 5". So a "samsung galaxy" search no longer prices an S24
against S9s, and an "iphone pro max" search keeps 12s and 15s apart. A title naming several ("case for iPhone 12 13 14")
counts as none, and a typical price saved before reads as it did. Carrier locks are a fourth axis (`TKRules.lockOf`,
keys ending "/locked"): "carrier locked", "locked to Verizon", or a carrier's name without "unlocked" ("128GB Cricket")
puts a phone with locked sales only; "Unlocked" or nothing puts it with the rest; an iCloud or FRP lock isn't a
carrier's. A locked listing tries locked sales first, then its kind's (the hover says there were too few locked ones),
and once it's compared with locked sales its lock is no longer the reason it's cheap. A search naming a carrier, or
sales over 60% locked, makes the lock the thing itself. Storage: "8GB+128GB" and "AT&T" no longer cut a title short.
Eval: 5 new listings on "iphone 13" and "samsung galaxy" searches; against the one median 4 of them came out wrong (an
S24 "Above typical", a locked iPhone "Good price"), and the S24 Ultra bait at 38% of its kind would have cleared after
a scan.

Graphics cards and processors (2026-11-02, dabloonery asked for sturdier version matching): a card's or processor's
exact model is its generation (`TKRules.partOf`: "rtx 3060 ti", "rx 6700 xt", "arc a770", "ryzen 5600x", "ryzen
5800x3d", "i7 12700k", "ultra 7 265k"; "3060Ti" and "6700XT" read as written apart), read before "12th Gen", and a
card's memory is its size (`TKRules.vramOf`, 2GB to 48GB: a 3060 12GB against 12GB ones, not 8GB). Unlike a search's
own generation, a search's own model stays a group ("rtx 3060" keeps plain 3060s apart from the Tis that eBay mixes
in), unless every sale is that model. In a card or processor title there's no tier ("FTW3 Ultra", "ITX Mini" are a
maker's line), a Mac is still read by its chip or year, and a whole computer's sizes are its memory and storage. Not
read as one: a Sony RX100, a "Mustang GT 500" (GT needs GeForce or NVIDIA), a "BMW i3 2015" (a four-digit i3 to i9
needs Intel, Core, a CPU word or a letter after it), or a list of models ("RTX 3060 3070 3080 bracket"). A lesser model
than the search names is a reason it's cheap (`TKRules.lesserPart`: a plain 3060 in a "3060 ti" search, an 8GB card
in a "12gb" one), and "GDDR6", "LGA1700", "12700KF" or "5800X3D" at the end of a title is no longer taken for a
scammer's code. Eval: 8 new listings on "rtx 3060" and "ryzen 5 5600" searches; 5 of the 7 honest ones were wrong
before (a Ti and a 5600X3D "Above typical", an 8GB card and a 5600G "Good price"), all right now.

Cameras and lenses (2026-11-02, dabloonery: "make the version filtering even more robust", one category at a time). A
search for a camera (a camera maker and a model like "a7", "5d", "z6", or "camera") or a lens (a focal length or
"lens") is marked in `_same` ("#camera", "#lens"; `TKRules.cameraSearch`), and its sales are read the camera way. A
camera: "Mark III", "Mk2", "III" after the model and fused forms ("A7III", "A7M3", "5DMKIV", "X100V") are the
generation; a letter after the search's model is a model of its own ("a7R", "a7C" in a "sony a7" search, "X100F");
a lens with the body ("with 28-70mm", "lens kit") is a "kit", and "body only" is the plain one (titles leave it out as
often as they say it). Not "Interchangeable-Lens Camera" (how Sony names a body), a lens cap or a cleaning kit. A
lens: its focal length and widest aperture are its tier ("f1.8" in a "canon 50mm" search), "II", "Mark II" or
Tamron's "G2" its generation (not Tamron's "Di III"), and a Canon or Nikon mount right before the focal length ("RF
50mm", "Nikkor Z") takes storage's place, so a lens that doesn't say its mount is compared with any. Sony's and
Fujifilm's mounts go unsaid too often to tell apart; a "sony ps5", "canon pixma" or headphone search is read as
before. Eval: 10 new listings on "sony a7" and "canon 50mm" searches; against the one median 7 of the 8 honest ones
were wrong (an a7 II "Great price", an a7 IV, an a7R and an f/1.2L "Above typical") and both baits were only Check
first. Left: camera models in a search that names only the line ("canon eos", "fujifilm x-t": "R6" beside "R50"),
Sony and Fujifilm mounts, and "L", "IS" or "VR" lens lines with the same aperture.

Watches and tablets (2026-11-02, dabloonery asked for sturdier version matching): each kind now reads its own
versions on the same three axes (`deviceOf`, `tierIn`, `genIn`, `sizeIn` in `content/rules.js`). A watch's size is its
case and whether it's cellular ("45mm cellular"), never storage; "Watch5", "Series7" and an "S9" are read as numbers,
"GPS + Cellular" is one thing (not a watch with something added), Galaxy's Classic and Active are tiers, a Forerunner's
245 is its model, and a 2022 Apple Watch SE is the 2nd generation. A Galaxy Tab's "S7" or "A7" is its generation; a
Surface's line (Pro, Go, Laptop, Book, Studio, Pro X) is its tier and "Surface Pro 7 i5" is a 7 ("11th Edition" an 11);
a Kindle's line (Paperwhite, Oasis, Scribe, Signature) is its tier, and a Paperwhite 3, a 2015 Paperwhite and a "7th
generation" one are all Amazon's 7th; a Fire's "HD 10" (with Plus or Kids) is its tier, since the number is the screen,
and its year is its generation ("Fire HD 10 2021" is the 11th, so "fire hd 10" doesn't read as a 10th generation). A
tablet's size adds "cellular" to its storage, iPads too. Eval: 8 new listings on "apple watch" and "kindle paperwhite"
searches; against the one median 3 of the 6 honest ones were wrong (a Paperwhite 3 "Great price", a cellular Series 9
and a Paperwhite 5 "Above typical") and the Series 9 bait would have cleared after a scan. Not read yet: a watch's case
material (stainless steel and titanium sell above aluminum), Garmin's "7X" and "255S", and model codes ("SM-T870").

Consoles and handhelds (2026-11-02, dabloonery asked for each category in turn): `TKRules.consoleOf` reads what the
general rules missed. PlayStation: the number is the generation ("PS5" is "PlayStation 5", so a "playstation" search
keeps PS4s apart), Pro, Slim, Digital and Slim Digital are tiers, a disc one is the plain one, and model codes count
(CFI-1xxx/2xxx/7xxx with A or B for disc or digital; CUH for a PS4, so "CFI-2015" isn't a year). Xbox: the line (360,
One, Series) is the generation and S, X or E the tier ("Series X|S" names both: any); before, a Series S and a Series X
were one group. Nintendo: DS, DSi, 3DS and 2DS are generations with XL ("LL"), Lite and New as tiers ("Brand New" is a
condition; every 2DS XL is a New one); Game Boy Advance, Color and Pocket are generations with SP, a backlit SP
(AGS-101) and Micro as tiers; Switch codes HEG-001 (OLED), HDH-001 (Lite), HAC-001(-01) (V2) and BEE-001 (Switch 2),
and a Switch 2 counts in a "nintendo" search too. Also a Quest 3S apart from a Quest 3, a ROG Ally X and a Legion Go S.
A console the search names is the thing itself ("xbox series x"). Only for typical prices saved from now on, as with
the "@" names. Eval: 11 new listings on "ps5", "xbox series" and "game boy advance sp" searches; 6 of the 9 honest
ones were wrong before (a Series S "Great price", a Series X and a backlit SP "Above typical"), all right now.

Graded cards, comics and sealed games (2026-11-18, from the competitor audit): the grader and grade are the tier
(`TKRules.gradeOf`: PSA, BGS/Beckett, SGC, CGC, CBCS, CSG, HGA and WATA 1 to 10, VGA 10 to 100), so a PSA 10 is
compared with PSA 10 sales and a raw card with sales that name no grade. A grade is never the thing itself on a page
of mostly graded sales (a raw card there still needs raw ones), unless the search names it ("charizard psa 10").
"PSA/DNA" (an autograph check) and "PSA 50" aren't grades.

## After real use (2026-10-16)

dabloonery's notes from using the beta on eBay and Marketplace.

**Fixed in 0.50.2** (PR #42; it reached main only on 2026-10-22, without its version bump. Still to check on the real sites, marked *real site*):

- Messenger pop-ups on Facebook got tags and were read as a listing. Small fixed boxes (chat windows) are skipped
  (`TK.inChatBox`), and a listing dialog must be at least 560px wide. *Real site.*
- Marked-down prices were read backward when Facebook put the struck-through old price first or on the same line.
  The struck-through price is found by its style (`TK.isStruck`) on cards and on the listing page. *Real site.*
- A listing analyzed on its own page was scored again by a page scan when its shipping showed only on the listing
  page. A saved analysis now also matches on the asking price.
- The panel's theme follows the page (light eBay, light panel) when the setting is Match (now "Match the page").
- eBay's home page opens on Home with no "This page" tab.
- The compare and "What I want" boxes fold away again with Done or Esc after Change or Edit.
- Skipped's Hide leaves "Great price, if it's real" listings on the page, as the list does. (Where they sort is set
  by [Honest low prices](#honest-low-prices), item 8; #42's own sort order was left out.)
- A listing's own Typical price tries a four-word search once when its whole title finds too few sales.
- Settings and the hub page use the same tire mark as the panel, and have a tab icon.

**0.50.3**, from the first real-site check (Claude in Chrome, logged in): chips still drew over a Messenger
window, and the listing page read the struck-through price. Each card's marks now stay in their own layer
(`isolation:isolate` on the card), chat links count as chat whatever the width of the chat dock, a strike set
up to six boxes above the price counts, and the listing page never takes a struck price. Switching back to Buyer
before a scan clears the Reseller line.

**After 0.58.0** (dabloonery, 2026-11-17): tags and chips still showed inside a Messenger chat docked at the foot of a
Marketplace page and covered its close button. The reader skipped chat links, but the pass that puts tags back on
recycled cards found every link to a listing, the chat's too. Cards are now checked with `TK.inChatBox` before they're
dressed (`tests/e2e/marketplace.ts`). *Real site.*

**Why eBay sold search fails so often** (from the code; can't be checked from here): one browser check pauses every
lookup for an hour; on Facebook with no eBay tab open, lookups come from the background, which eBay trusts less;
eight lookups an hour at most; and a long title often matches fewer than five clean sales. Opening any eBay tab
helps the second. Since the pacing round (after 0.58.0): an answer is kept a day, not six hours; two tabs asking
for the same search make one lookup and share it; and after a check, the next one the same day pauses for 2 h,
then 4 h, then 6 h, with half the lookups at three times the spacing for a day, so lookups stop knocking on a
door eBay has just shut.

**For dabloonery to pick** (not built):

1. *Typical price.* Rename it ("eBay sold price", "Sells for"), show it as one line at the top of the panel and in
   each card's tag, and when eBay won't answer, offer: the AI's estimate (when set up), the price of similar
   listings on the page (the asking-price middle, labeled as asking), or the "See sold listings" link.
2. *AI features without an AI.* With no AI set up, hide Scan, Analyze and the Buyer/Reseller switch behind one
   "Add an AI for scores" line, so the free tools lead.
3. ~~*Filters.* Match the sites' own~~ Replaced by [Brief 13](#brief-13-filters-that-set-the-stores-own)
   (dabloonery, 2026-10-23): Tirekick's filters set the store's own where it has one, instead of copying them.
4. *Scam check.* One "Check for scams" button that runs the photo check, the reverse image search, the seller and
   wording checks together and gives one answer, in place of the separate photo buttons.

---

## Chrome Web Store: each upload

*The first submission (0.50.0, the public beta) is done; its full checklist (accounts, domain, images, store
forms) is in git history before 2026-10-22. Store form answers are in `store/LISTING.md`; the security review
is in `store/SECURITY-REVIEW.md`.* Nothing is uploaded without dabloonery's OK.

- [ ] dabloonery says which build goes up; it carries `main`'s version, one step above the store's. After the upload, move `main` one step on (1.0.0 to 1.0.1, and `version_name` to 1.0.1-dev).
- [ ] `deno task test`, then `deno task pack`. Unzip `dist/tirekick-<version>.zip` into a fresh folder, load it
      with **Load unpacked**, and click through: an eBay search, the panel, a scan with a key, a Marketplace
      search, settings, a backup and restore.
- [ ] If what's read, stored or requested changed: `store/PRIVACY.md`, `site/privacy.html` (and tirekick-site)
      and `store/LISTING.md` say so before the upload.
- [ ] With the 1.0.0 upload (it replaced the planned 0.59.1): the site pages and `store/PRIVACY.md` already use the
      [name check](REFERENCE.md#name-check-2026-12-24) names in `site/support.html`, `site/privacy.html`,
      `site/index.html` and `store/PRIVACY.md` ("Look up typical price", "Copy a page report", "Open Tirekick's
      page", "Notify me about great deals on saved searches", "profit" for the price gap) on the 1.0 branch. Copy `site/` to tirekick-site with the upload.
- [ ] After approval: install from the store in Chrome and in **Vivaldi**, and run the checks in the security
      review's Vivaldi section (icon and badge, shortcut, the right-click entries).
- Keep the unpacked copy used day to day separate from the store install: they have different extension IDs, so
  saved data doesn't move between them (**Save a backup** and **Restore** carry it across).

### Edge Add-ons and addons.mozilla.org

The same steps as above, and nothing goes up without dabloonery's OK. `deno task pack` writes both zips.

- **Edge** (Microsoft Partner Center, free): `dist/tirekick-<version>.zip`, the same zip as Chrome's. Load it in
  Edge (`edge://extensions`, Developer mode, Load unpacked on the unzipped folder) and click through as above,
  plus the Vivaldi checks (icon and badge, Alt+Shift+L, the right-click entries). Listing text, privacy policy
  link and screenshots come from `store/LISTING.md` and `store/screenshots/`.
- **Firefox** (addons.mozilla.org, free): `dist/tirekick-<version>-firefox.zip`. `tests/e2e/firefox.sh` runs it in
  Firefox (CI does, on every PR); then load it at `about:debugging` → This Firefox → Load Temporary Add-on (pick
  the zip itself) and run the [Firefox checks](#firefox-built-2026-11-02). Every answer AMO's forms ask for (no
  source upload, Firefox only, not Android, the data question, the reviewer notes) is in `store/LISTING.md` under
  "addons.mozilla.org". The data question: "Website content" is optional, asked for when the AI is turned on (it
  matches `data_collection_permissions`, set in `scripts/pack.mjs`, and `store/PRIVACY.md`). The add-on id
  `tirekick@tirekick.app` never changes, or Firefox users lose their saved data on the next update. After AMO
  approves it, add an "Add to Firefox" button to the site (`site/index.html` and the tirekick-site repository).

### If the review comes back with questions

- **"Broad host permissions":** point to the optional-permission justification; offer to remove the
  custom-address option for 1.0 if needed (security review M1).
- **"Runs on all of facebook.com":** Facebook is a single-page app; the script only reads `/marketplace`
  pages (security review M2).
- **"Purpose unclear" or "keyword stuffing":** the AI service names in the description can be trimmed
  to "Claude, OpenAI, Gemini and more".

---

<!-- merged from robustness-plan.md -->

## Tirekick: making the no-AI features sturdier

*Planned 2026-10-14; all eight items shipped in 0.36.0 (#14 to #21). The full plan, with how each part could
break, is in git history before 2026-10-22.*

1. **Layout watch**: on results pages the panel counts how many listings it could read (`TKRules.readHealth`),
   keeps it per store in `siteHealth`, and Home says when a store looks broken.
2. **Storage that can't silently fill up**: caps per record, and a storage error that says so and points at Backup.
3. **One writer for shared data**: `send("storeEdit", …)` through the background (`applyEdit` in `lib/shared.js`).
4. **Restore that can't break the panel**: backups are checked, and older shapes upgraded.
5. **Sold prices you can trust more**: a confidence on every median, paced and cached lookups (`lib/sold.js`).
6. **Plain logic out of the panel**: `content/rules.js`, unit tested without a page.
7. **Parsing edge cases and words**: prices, ranges, shipping, lots and auctions, in the adapter unit tests.
8. **Upgrades from older versions**: `TKShared.upgradeStorage` with `STORAGE_VERSION`.

*Still open:* real saved listing, sold and category pages (real eBay and Marketplace searches are fixtures since #90).

---

<!-- merged from briefs/README.md -->

## Tirekick feature briefs

The briefs (1 to 7 written 2026-10-14, 8 to 10 on 2026-10-15) are written so another agent can pick one up cold. Each started as a plan; where a part has been built since, the brief or [Where things stand](#where-things-stand) says so.

| # | Brief | Size | Depends on |
|---|---|---|---|
| 1 | [Alerts on saved searches](#brief-1-alerts-on-saved-searches) | Medium | 0.36.0 port (auto-scan, per-search wants). dabloonery chose options 1 and 2 (2026-10-14) |
| 2 | [Price history on saved items](#brief-2-price-history-on-saved-items) | Small to medium | Nothing new; feeds brief 3 |
| 3 | [Offer helper](#brief-3-offer-helper) | Small to medium | Better with brief 2 |
| 4 | [Stronger scam checks](#brief-4-stronger-scam-checks) | Medium | Nothing new |
| 5 | [More stores](#brief-5-more-stores) | Large (one PR per store) | 0.36.0 port (site table) |
| 6 | [Sync and export](#brief-6-sync-and-export) | Small (export) to medium (sync) | Nothing new |
| 7 | [Built-in browser AI](#brief-7-built-in-browser-ai) | Medium | Nothing new. First after the 1.0.0 launch (dabloonery, 2026-10-14) |
| 8 | [Price data beyond eBay sold listings](#brief-8-price-data-beyond-ebay-sold-listings) | Small to medium | A check on 30 real listings first |
| 9 | [More browsers](#brief-9-more-browsers) | Small (Edge) to large (Safari) | Nothing new |
| 10 | [More AI options](#brief-10-more-ai-options) | Small | 0.40.0 service menu |
| 11 | [Side panel mode](#brief-11-side-panel-mode) | Medium | Nothing new; must keep the drawer for Vivaldi |
| 12 | [Choose what Tirekick shows](#brief-12-choose-what-tirekick-shows) | Small to medium (3 PRs) | Nothing new; waits on dabloonery's answers |
| 13 | [Filters that set the store's own](#brief-13-filters-that-set-the-stores-own) | Small to medium (3 PRs) | Nothing new |
| 14 | [Recall check](#brief-14-recall-check) | Small to medium (2 PRs) | Nothing new; a check on 30 real titles first |

Suggested order: 2 → 3 → 4 → 6 (export) → 5 (Craigslist first) → 1.

### Read this before any brief

**Where the code is.** `github.com/dabloonery/tirekick`; start from the latest `main` (0.57.0 on 2026-10-22). The site table is `TKSites` in `lib/sites.js`.

**What already exists (don't rebuild it).** Several of these ideas are partly built. Each brief has a "What's there today" section with file and line references to main at `381f758`. Line numbers will drift; search for the names.

**The ground rules** (README, "Ground rules", from the ux-spec branch). They exist because eBay's and Meta's terms prohibit unattended collection, and breaking them gets dabloonery's accounts flagged:
- Only pages you're looking at. Never open, crawl or refresh a store's page by itself. Auto-scan reads only a search tab that's on screen.
- Requests to the stores are few, spaced and started by you: eBay sold lookups are at most 8 an hour, 5 seconds apart, cached a day (`lib/sold.js` after the port).
- Never get past a bot check. Stop and say so.
- Nothing leaves the browser except to the AI service the user chose and eBay's own search. No server, no analytics, no account.
- Estimates are labeled as estimates.

**Permissions.** A new *required* permission with a warning makes Chrome (and Vivaldi) disable the extension on update until the user accepts. New capabilities go under `optional_permissions` / `optional_host_permissions` and are requested when the user turns the feature on.

**dabloonery's browser is Vivaldi** (Chromium). Anything that touches browser APIs beyond what's already used (notifications, `storage.sync`, side panel, alarms) must be checked in Vivaldi, not just Chrome. The automated tests run headless Chrome; the brief's "done" list says what dabloonery should check by hand.

**Copy.** US English only. Follow the Voice and copy part of [`docs/REFERENCE.md`](REFERENCE.md): verdict first then why, "Likely scam" never "Scam", estimates say so, sentence case, no exclamation marks except in the seller message. Copy about what Tirekick *is* stays store-neutral ("the stores where you shop"); name a store only where the feature really is store-specific. More stores are coming.

**Look.** Flat, no gloss and no 3D. Scores are tires seen from the front: a round ring of tread around the number, never tilted, with no wheel, rim or spokes drawn in it (dabloonery's pick, 2026-12-25; before 1.0 they were tread dots). Tokens live in `lib/theme.js` (`TKTheme`, local `THEME` in `content/panel.js`). Reuse existing components (status line, Home alerts, chips, hover card, the sparkline in `lib/shared.js` `S.spark`) before adding new ones.

**Tests.** `deno task test:unit` (unit), `tests/all.sh` (everything, real extension in headless Chrome against a mock AI). Add a unit test for any new pure rule and an e2e check for any new surface. A known flaky one: "Filter button opens the fields" fails on main too (headless timing).

**Shipping.** Draft PR per brief against `main`, keep the version as it is (it moves one step per store upload, never per PR), update `docs/ux-spec.md` (states table and components), `README.md`, and `store/PRIVACY.md` / `store/LISTING.md` whenever what's read, stored or requested changes. No Chrome Web Store submission until dabloonery says.

---

<!-- merged from briefs/1-saved-search-alerts.md -->

### Brief 1: Alerts on saved searches

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests).

#### Goal

Tell the user, without them watching the panel, when one of their saved searches turns up a listing scored **Great** (or at their price), so Tirekick is useful between shopping sessions.

#### User story

As a buyer with a saved search for "pentax k1000", I want a notification when a new Great listing appears, so I can get to it before someone else does, without re-running the search myself.

**Built 2026-10-28.** Great finds are kept on the saved search (`gk`, `TKShared.mergeGreats`: a week, five at most),
raise a Home alert and the toolbar number (`kind: "great"` in `TKShared.alerts`), and with the opt-in switch a
notification (`notifyGreats` in `background.js`, optional `notifications` permission). A great find is a listing first
seen on this visit that a scan calls great or, before a scan, reads as a great price for free (so it works with the AI
off). **Check my saved searches** on Home (and the hub) opens up to 12 saved searches in visible tabs, one at a time,
each waiting for the panel's `searchSettled` (or 45 s) plus 5 s; with automatic scanning on and a paid AI it needs a
budget. Open questions answered with their defaults: great finds only (at your price already alerts), and the
notification has the title and price. Left for dabloonery: a notification checked in Vivaldi.

#### dabloonery's decision (2026-10-14): build options 1 and 2

The idea as first pitched ("check saved searches in the background") **breaks the ground rules**: Tirekick never opens, crawls or refreshes a store's page by itself, and auto-scan only reads a search tab that's on screen. eBay's and Meta's terms are why. So the agent must not build background polling. Three ways to do this instead, recommended first:

1. **Alert from what you're already looking at (recommended, fully within the rules).** When auto-scan (0.36.0) scores a listing Great on a page that matches a saved search, record it on the saved search and raise an alert: the toolbar badge, Home's "Worth another look", and, if the user turns it on, a browser notification. Useful when a saved search sits open in a tab you glance at, or when you browse a matching search and miss the tag.
2. **"Check my saved searches" button (within the rules, user-started).** One press on Home opens each saved search in a new tab in the foreground window, one after another and spaced like sold lookups, and auto-scan scores each while it's on screen. The user started it and sees every page. Notifications then come from option 1.
3. **Scheduled background checks (outside the rules).** `chrome.alarms` opening hidden tabs or fetching search pages. Not recommended; only with dabloonery's explicit decision to change the ground rules and an understanding of the account risk.

**Decided by dabloonery on 2026-10-14:** build 1 and 2 (the "Check my saved searches" button). Don't build 3; the ground rules stay as they are.

#### What's there today

- Saved searches: `savedSearches` in `chrome.storage.local`, `"site|query" -> { site, q, url, a0, v, n, fresh, deals, deal }` (`content/panel.js`, `let savedSearches`, and `noteSearchVisit`, which records how many listings were at your price, `deals`, on each visit).
- Alerts: `TKShared.alerts()` in `lib/shared.js` turns saved listings that got cheaper and saved searches with `deals > 0` into alerts, with `alertsAck` marking what's been seen. `alertSummary()` writes the toolbar tooltip.
- Badge: `updateBadge()` in `background.js` (navy badge, count of new alerts), refreshed on storage changes. `openPanel()` opens on Home when something's new.
- Home tab: `content/home.js` (`TKHome.mount`), "Worth another look" first. The hub page (`hub/hub.js`, from the port) shows the same Home off-store.
- Auto-scan (from the port): `autoTick()` / `scan({ auto: true })` in `content/panel.js`, setting `autoScan` (off by default), stops at the monthly budget, never in a background tab (`document.hidden`).
- Per-search wants (from the port): each saved search keeps its own "What I want", so a Great on one search is judged by that search's wants.
- No `notifications` or `alarms` permission in `manifest.json` today.

#### How it would fit

- **Record Great finds on the saved search.** In `noteSearchVisit` (or right after a scan settles), count listings with verdict `great` that aren't hidden, filtered or likely scams, and store `greats` plus the keys of the newest few (`gk: [...]`, capped) on the saved search record. Only listings first seen since the last visit count as new.
- **New alert kind.** Extend `TKShared.alerts()` with `kind: "great"` (id `g:<searchKey>`, value = newest great key, so a new one re-raises it). Update `alertSummary()` ("1 saved search found a great deal"). Home and the hub render it with the existing alert row; clicking opens the saved search (or the listing, if one).
- **Notifications (opt in).** A settings switch, "Notify me about great finds on saved searches", off by default. Turning it on requests `notifications` through `chrome.permissions.request` (add `"notifications"` under `optional_permissions`). `background.js` listens for the storage change, and posts one `chrome.notifications.create` per new alert (icon `icons/icon128.png`, title "Tirekick", message in voice: "Great deal on your “pentax k1000” search: $85, sold ones go for $140"). Click opens the listing in a tab. Never more than one per saved search per hour.
- **Option 2, "Check my saved searches" (approved):** a "Check my saved searches" button on Home and the hub, opening tabs with `chrome.tabs.create({ active: true })` one at a time, each waiting until auto-scan has finished on it (a message back from the panel) and a gap of at least 5 seconds. Needs auto-scan on and a budget set; say so before starting, with the estimated cost.

#### Files likely touched

`lib/shared.js` (alerts, summary), `content/panel.js` (record greats on the saved search), `content/home.js` and `hub/hub.js` (render the new kind), `background.js` (notifications, click handler, badge), `options/options.html` + `options/options.js` (the switch and permission request; add the flag to `FLAGS`/`cleanSetting` in `lib/shared.js` so backups carry it), `manifest.json` (`optional_permissions`), `store/PRIVACY.md`, `store/LISTING.md`, `docs/ux-spec.md`, tests (`tests/unit/shared.test.mjs`, an e2e check in `tests/e2e/features.ts`).

#### Open questions

- Is "Great" the only trigger, or also "at your price" (that already raises a Home alert, without a notification)?
- Does a notification ever include the price and title, or just "a great deal"? (Default: title and price; they stay on this computer.)
- Vivaldi: check that `chrome.notifications` shows in Vivaldi's own notification style and that clicking it focuses the tab. Vivaldi has its own notification settings that may block it by default.

#### How to know it's done

- With auto-scan on and a saved search open, a new Great listing raises the badge, a Home alert, and (switch on) one notification; clicking it opens the listing. A second scan of the same page doesn't raise it again.
- With the switch off, no `notifications` permission is requested or held; turning it off releases nothing extra and stops notifications.
- Nothing opens, fetches or refreshes a store page without the user's action (for option 2, only after the button press, with visible tabs). Checked by reading the diff and by an e2e test that counts page requests.
- Unit tests for the new alert kind; e2e test for the record-and-alert path against the mock AI; `tests/all.sh` green.
- dabloonery has checked a notification in Vivaldi.
- Privacy page and listing mention the notification permission and that alerts come only from pages you open.
- "Check my saved searches" opens each saved search in a visible tab, one at a time and at least 5 seconds apart, lets auto-scan finish on each, and says the estimated cost before starting; it refuses to start with auto-scan off or no budget set.

---

<!-- merged from briefs/2-price-history.md -->

### Brief 2: Price history on saved items

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests).

#### Goal

Show how a saved listing's price has moved and how long it has been for sale, and say plainly when the seller is likely to take a lower offer.

#### User story

As a buyer watching a saved camera, I want to see that it's dropped twice in three weeks and has been listed for 40 days, so I know to offer low instead of paying the asking price.

#### What's there today (most of the data already exists)

- **Price memory:** `memory` in `content/panel.js` (`listingMemory` in storage), per listing key: `{ p: last price, pa: since when, f: first seen, a: last seen, o: first opened, h: [[earlier price, since], ...] }`. Kept 90 days, capped at 6000 listings (`MEMORY_DAYS`, `MEMORY_MAX`). Item price without shipping; auctions aren't tracked for drops.
- **Saved listings:** `saved` record `{ t, u, img, p0: price when saved, a0, p: last price seen, a: last seen }`. `TKShared.dropped()` flags a drop of 3% or $1; Home and the badge alert on it.
- **Sparkline:** `priceHistory()` in `content/panel.js` draws `TKShared.spark()` (from `lib/shared.js`) beside each saved listing, from `memory[k].h`.
- **Motivated seller words:** `TKRules.MOTIVATED` in `content/rules.js` ("moving sale", "must go", ...).
- **Best offer:** eBay cards and item pages report `bestOffer` (adapters).
- **The limit:** prices only update when the user has that listing (or a search showing it) on screen. That's the ground rules, and it stays. History is "prices you've seen", and the copy should say so.

#### What's missing

1. **Time on market.** `f` is when *you* first saw it, not when it was listed. The listing date is on the page: eBay item pages show "Listed on…" in some layouts and the item specifics; Marketplace shows "Listed 3 weeks ago in …". Read it in the item readers (`content/adapters.js`, the per-site `ITEM_READERS` after the port) into a `listedAt` (approximate for "3 weeks ago") and store it on `memory` and `saved`.
2. **A "likely to take less" signal.** A small pure function in `content/rules.js`, e.g. `TKRules.softSeller({ drops, daysListed, bestOffer, motivated, relist })`, returning a level (`none | some | likely`) and the reasons. Rough start: two or more drops, or listed 30+ days, or best offer on with a drop, or motivated words. Weights belong in one table so they can be tuned.
3. **Saved item detail.** Expand a saved row (or its hover) to show: the sparkline at a readable size, "Down $30 (−18%) since you saved it", "Listed about 6 weeks ago", and the signal line ("Seller may take less: 2 price drops, listed 40 days"). Reuse the hover card and chip styles; no new colors (use the `fair`/`good` verdict tokens from `lib/theme.js` only for the signal dot if needed).
4. **Relists.** A listing ended and posted again (new id, same seller and title) resets its age. eBay has "similar sponsored"/relist links; Marketplace's code-stem matching (`codeStems`) already links reposts. Optional: link a relist to the old key's history when the title and seller match. Treat as a stretch.
5. **Keep history for saved listings past the 90-day cap.** Pruning in `saveMemoryNow()` should never drop a key that is in `saved`.

#### Files likely touched

`content/adapters.js` (listed date on item pages and Marketplace cards where shown), `content/rules.js` (`softSeller`), `content/panel.js` (store `listedAt`, saved row detail, pruning exception), `content/home.js` (drop alerts can carry the signal), `lib/shared.js` (maybe a `daysListed` helper), fixtures under `tests/fixtures/` (item pages with listing dates), `tests/unit/rules.test.mjs`, `tests/e2e/features.ts`, `docs/ux-spec.md`.

#### Open questions

- Should the signal show on every listing (from memory) or only saved ones? Default: saved ones and the listing page, since those are where an offer happens.
- How confident is "about 6 weeks ago" from Marketplace's relative text? Show "about" always.
- Does dabloonery want the "likely to take less" signal to feed the offer helper (brief 3)? Default: yes, as an input.

#### How to know it's done

- A saved listing seen at three prices shows the line, the total drop, the listed age and the signal with its reasons; copy says these are prices you've seen.
- Listing dates are read from the eBay and Marketplace fixtures (unit or adapter tests), and absent dates leave the line out rather than guessing.
- `softSeller` has unit tests for each reason and for "none".
- Saved listings' memory survives the 90-day prune (test).
- No new requests to any store: everything comes from pages the user opened.
- `tests/all.sh` green; screenshots in dark and light checked at desktop and 400px.

---

<!-- merged from briefs/3-offer-helper.md -->

### Brief 3: Offer helper

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests).

#### Goal

Turn the existing "Suggested offer" on a listing into a helper the user trusts: an opening offer anchored on sold prices with the reasoning shown, a walk-away price, and a short message ready to send that fits the store.

#### User story

As a buyer on a $120 Marketplace listing where sold ones go for $95, I want Tirekick to suggest opening at $80, tell me why, and give me a polite message I can paste, so I can negotiate without doing the math or feeling awkward.

#### What's there today

- The listing analysis prompt (`ITEM_BASE` in `background.js`) asks the model for `offerLow` / `offerHigh` ("a sensible whole-dollar offer range if negotiation is possible").
- The listing view (`content/panel.js`, the `.offer` block near "Suggested offer:") shows the range, "Accepts offers." for eBay best offer, and one message with **Copy message**: "Hi! Is this still available? Would you take $X?" plus "I can pick up whenever suits you." on Marketplace. Auctions get a suggested max bid instead.
- Sold-price reference: `market` (`{ median, p25, p75, n, parts }`) from eBay sold listings, passed into the prompt and shown as the sold line.
- Reseller mode shows a resale margin after fees and parts.

#### What's missing

1. **A deterministic anchor.** The range today is whatever the model says. Compute an anchor in a pure function (`TKRules.offerPlan` in `content/rules.js`): from the sold reference (`p25`, `median`), the asking price, shipping, condition (working vs parts), and, once brief 2 lands, the "likely to take less" signal. Output: `open` (first offer), `walkAway` (most worth paying), `reasons` (short phrases), `confidence` (from `market.n`). Round to friendly numbers ($80, not $79). Let the model's range adjust within bounds, never replace the math when there's a solid reference. With no sold reference (fewer than N sales), fall back to the model's range and say it's a rough guess.
2. **Show the why.** One line under the offer: "Open at $80, walk away above $100: sold ones go for $85 to $105 (24 sales)." Estimates say so.
3. **Messages that fit the store and the moment.** Two or three short variants the user picks from (friendly, direct, bundle or pickup), templated in code, not generated, so they're free and predictable. Store-specific bits come from the site table (`local` sites say "I can pick up"; eBay with best offer says to use the Make offer button, with the amount, rather than a message). Keep the voice doc's one exception: "Hi!" may have an exclamation mark.
4. **Editable before copying.** The message is a small text field, prefilled; Copy copies what's there.
5. **Never sends anything.** Tirekick doesn't type into the store's message box or press Make offer. Copy only. That keeps it inside the ground rules and the stores' terms.
6. **Counteroffer (stretch).** A "They said $100" field that answers with accept, counter at X, or walk away, from the same plan.

#### Files likely touched

`content/rules.js` (`offerPlan`, message templates), `content/panel.js` (the `.offer` block, message picker, edit field), `background.js` (pass the plan into the prompt so the summary agrees with it; keep `offerLow`/`offerHigh` in the schema), `lib/sites.js` after the port (store wording per site, if not already in `local`), `tests/unit/rules.test.mjs`, `tests/e2e/features.ts` (listing page shows the plan and copies the edited message), `docs/ux-spec.md`, and copy reviewed against the Voice and copy part of `REFERENCE.md`.

#### Open questions

- How aggressive should the opening offer be by default? Suggested default: midway between `p25` and the median, never above asking, never under 60% of asking (it reads as a lowball and gets ignored).
- Show the walk-away price to the user, or keep it implicit? Default: show it.
- Reseller mode: anchor on the price that leaves the user's target margin instead of the sold median? Default: yes, with the margin shown.
- Should the helper appear on cards (hover card), or only the listing view? Default: listing view only.

#### How to know it's done

- On the eBay and Marketplace listing fixtures with a mocked sold reference, the panel shows open and walk-away prices and the reason line, and the numbers match `offerPlan` (unit tests with several sold distributions, no reference, parts-only, auction).
- Messages change with the store (pickup line on local stores, Make offer note on eBay best offer) and copy exactly what's in the field.
- Nothing is typed into or submitted on the store's page (checked in the diff).
- All copy is US English, sentence case, verdict-first, and labeled as an estimate.
- `tests/all.sh` green; screenshots of the listing view in dark and light at desktop and 400px.

---

<!-- merged from briefs/4-scam-checks.md -->

### Brief 4: Stronger scam checks

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests).

#### Goal

Catch more likely scams without asking a model: photos reused across listings, brand-new seller accounts, and prices too far under what sold ones go for. Each mark says why, in the "Likely scam" voice, never "Scam".

#### User story

As a buyer, I want Tirekick to warn me that this $60 iPhone uses the same photo as three other listings from different sellers, so I don't message a scammer.

#### What's there today (free marks, no model)

- **Reposts with title codes** (Marketplace): `codeStems` and `f.campaign` in `content/panel.js`; a title ending in a random code (`f.titleCode`) unless a scan says it's a model number. `TKRules.likelyScam()` in `content/rules.js`.
- **Off-site contact**: `f.offSite` (`tests/offsite.test.mjs` covers the patterns: spaced-out websites, odd phone numbers, WhatsApp, gift cards).
- **Seller ratings**: `TKRules.sellerWarning()` warns on few ratings ("New seller" at 0) or low positive %, from eBay's feedback (`sellerCount`, `sellerPct`), thresholds in settings (`minSellerRatings`, `minSellerPct`).
- **Photo checks** (paid, on request): `checkPhoto` in `background.js` asks the model if a photo matches the title; a mismatch makes the verdict suspicious (`TKRules.adjustedVerdict`). Photos are fetched only from store image hosts (`TKShared.isListingImage`).
- **The model prompts** (`SCAM_RULE`, `ITEM_BASE` in `background.js`) already say a too-good price makes a code-title scam more certain.

#### What's missing

1. **Reused photos.** Hash the thumbnail of each card the user has on screen with a small perceptual hash (a 64-bit dHash of a 9×8 grayscale thumbnail) and keep `photoHash -> [listing keys, sellers, first seen]` in a new storage map, capped and pruned like `listingMemory`. Same hash (Hamming distance ≤ 4 or so) on listings from **different sellers**, or under different titles, marks both "Likely scam: same photo as 2 other listings". Same seller relisting is not a scam sign. Images: thumbnails are on the store's CDN; drawing them on a canvas in the page taints it, so hash in the background worker (`fetch` + `OffscreenCanvas` / `createImageBitmap`, already allowed hosts `i.ebayimg.com`, `*.fbcdn.net`) or an offscreen document. Throttle: only cards that are visible, a few per second, cached by image URL. Fetching a thumbnail the page already shows is a CDN image request, not a store page, but keep the count low and say in the privacy page that thumbnails are compared on this computer.
2. **Brand-new seller accounts on Marketplace.** Marketplace listing pages show "Joined Facebook in 2026" and sometimes seller ratings. Read them in the Marketplace item reader (`content/adapters.js`) into `sellerJoined` and `sellerCount`, so `sellerWarning` applies there too, plus a new reason: joined within the last N months. Cards don't show this; it's a listing-page mark and a hover-card line once the listing has been opened.
3. **Price far under sold.** A deterministic rule in `content/rules.js`: total under ~40% of the working sold median (with at least ~8 sales, not a for-parts listing, not an auction, not a lot) gives the chip "Likely scam: far under sold price", or a softer "Too cheap? Check it" between 40% and 55%. Thresholds in one table. Shown only when the sold reference exists.
4. **One place for the reasons.** The hover card and the listing view already list scam reasons (`f.campaign`, title code, off-site). Add the new ones in the same shape so the order and wording stay consistent, and so a scan can confirm or clear them (as it does for title codes).
5. **Per-store rules.** Off-site contact and phone numbers are normal on Craigslist (see brief 5). Key the new rules by `site` so a later store can opt out.

#### Files likely touched

`content/rules.js` (price rule, new-account rule, hash distance), `content/panel.js` (hash map in memory, chips, hover card and listing reasons), `content/adapters.js` (Marketplace seller join date and ratings), `background.js` (thumbnail hashing message, if done in the worker), `lib/shared.js` (`isListingImage` already covers the hosts), maybe `offscreen.html` + `"offscreen"` permission if the worker can't decode images (check first; `createImageBitmap` works in MV3 service workers in current Chrome), `tests/unit/rules.test.mjs`, a new `tests/unit/photohash.test.mjs`, fixtures with duplicate thumbnails, `tests/e2e/marketplace.ts`, `store/PRIVACY.md`, `docs/ux-spec.md`.

#### Open questions

- How strict should "far under sold" be? Defaults above; dabloonery may want it softer for fix-up hunting (Reseller mode should probably skip it for "for parts" listings, which it does by excluding them).
- Is a new permission acceptable (`offscreen`)? Prefer no: try the worker first.
- How many photo hashes to keep? Default: 20,000, pruned after 90 days like listing memory.
- Should a reused-photo mark make the verdict suspicious before a scan (like reposts), or only add a chip? Default: chip plus the scan prompt is told, so the model decides the verdict.

#### How to know it's done

- Fixtures with the same thumbnail under two sellers mark both cards; the same seller twice doesn't. Unit tests for dHash and distance on sample images.
- A Marketplace listing fixture with "Joined Facebook in 2026" shows the new-account warning; one from 2015 doesn't.
- With a mocked sold median of $200, a $60 working listing gets "Likely scam: far under sold price", a $100 one gets the softer chip, a $60 for-parts one gets neither.
- Hashing doesn't slow long feeds: `tests/e2e/perf.ts` stays within its current budget.
- No store page is fetched; only thumbnails already on screen, from the allowed image hosts.
- Copy follows the voice doc ("Likely scam: …", reasons after the colon). Privacy page updated.
- `tests/all.sh` green.

---

<!-- merged from briefs/5-more-stores.md -->

### Brief 5: More stores

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests). This one depends on the 0.36.0 port (the site table).

#### Goal

Make Tirekick work on more secondhand stores, one at a time, through the site table: **OfferUp and Craigslist first, then Mercari, then Poshmark.** One draft PR per store.

#### User story

As a buyer who also shops OfferUp and Craigslist, I want the same scores, sold-price checks and scam warnings there, so I don't have to compare by hand across tabs.

#### What's there (after the 0.36.0 port)

- **The site table:** `lib/sites.js` (`SITES`, documented `Site` typedef: id, key prefix, hosts, matches, page types, item and search URLs, image hosts, `local`, card behavior, `titleCodes`, `soldReference`). Background, page scripts, the hub and settings read it instead of naming a store.
- **Per-site readers:** the maps in `content/adapters.js` (`READERS`, `ITEM_READERS`, `LISTING_LINKS`, `CARD_FINDERS`, `SEARCH_BUILDERS`, `BROWSE_CONTEXT`).
- **The how-to:** `docs/adding-a-site.md` (step by step, including permissions and tests). Read it in full before starting.
- **The guard test:** `tests/unit/sites.test.mjs` fails until a new site has every field and every per-site map.
- **Sold prices:** eBay's sold listings stay the price reference for every store (`soldReference: false` for the others), paced by `lib/sold.js`.

Note: some places still hard-code the two stores on main (`TKShared.safeUrl`, `itemUrl`, `searchUrl` and `isListingImage` in `lib/shared.js`, `cleanSaved`'s key pattern `^(ebay|fb):` in `options/options.js`). Check whether the port moved them onto the table; if not, do that first, in its own small commit.

#### What OfferUp and Craigslist are like (2026-10-13)

| | OfferUp | Craigslist |
|---|---|---|
| Pages | A React app (offerup.com/search?q=…, /item/detail/<id>); cards load as you scroll and are recycled, like Marketplace | Server-rendered per city (sfbay.craigslist.org/search/sss?query=…, /…/d/<slug>/<id>.html); the newer gallery and list layouts are built with script, the old "result-row" one still appears |
| Reading cards | By the link to /item/detail/ and the text inside it (the Marketplace approach: no class names) | `.cl-search-result` / gallery cards: title link, `.priceinfo`, location; the listing page has `#postingbody` and an attributes block (condition, make, model) |
| Price and shipping | Local pickup mostly; some "Ships" with a shipping price on the listing | Local only; prices are often round, sometimes $0 or $1 as a placeholder |
| Seller | Star rating, number of ratings, "TruYou" verified, join date, response time | None |
| What a scam looks like | Moving to text/email to pay by Zelle, Cash App or gift cards; "shipping only" for a local-looking item; brand-new account with no ratings | "I'm away, I'll ship it", payment before seeing it, fake escrow or overpayment, email relays. Phone numbers and "text me" are normal here, not a sign |

Risks: Both sites' terms limit automated collection. Tirekick would read only pages you are looking at, never fetch from these sites in the background: the same line it holds on eBay and Facebook. OfferUp may show less without signing in, and changes its app often; Craigslist's script-built layouts vary by city and device. Photo checks need their image hosts (images.craigslist.org, OfferUp's CDN) added to the allowed photo hosts.

#### Order and per-store notes

1. **Craigslist.** Stable server-rendered markup (gallery, list, and the old "result-row" layouts), per-city hosts (`*.craigslist.org`). Local only, no seller ratings, placeholder prices ($0, $1) mean no price. Phone numbers and "text me" are normal, so the off-site rule must not fire; "I'm away, I'll ship it", pay-first and fake escrow are the Craigslist scam signs. Needs the user's area for the hub's lookup (remember the last one visited).
2. **OfferUp.** A React app like Marketplace: recycled cards, late-loading prices; read by `/item/detail/` links and visible text, not class names. Seller stars, rating count, "TruYou" verified and join date feed `sellerWarning`. Some "Ships" listings. Needs a long-feed run of `tests/e2e/perf.ts`.
3. **Mercari.** Ships nationally, so compare on total with shipping. Mercari shows its own sold listings: consider it as a second sold reference (`soldReference`), or keep eBay only (open question). Cards have seller ratings.
4. **Poshmark.** Mostly clothing and shoes, a different shopper. Prices are often negotiated via offers; sold listings are visible. Brand-and-size matters more than model numbers, so the prompt's "what I want" and the sold comparison need checking for apparel. Lowest priority; dabloonery to confirm it's wanted.

#### Craigslist: built (2026-10-27)

From the outside review's "Blueprint 4", built to this brief. Off by default: settings' **Also work on Craigslist** asks
the browser for `https://*.craigslist.org/*` and `https://images.craigslist.org/*` (optional hosts) in the click and
gives them back when turned off; the background registers the page scripts there only while both hold
(`sitesInUse`). The site entry has `setting`, `isHost` (a host per city) and `photoOrigins`. Craigslist now serves
searches at www.craigslist.org/search/area/<city> and posts at www.craigslist.org/view/d/<slug>/<code> (found on
dabloonery's first live try, which read nothing): keys are `cl:<code>` (`idPattern`), and `itemUrl` gives
/view/<code>; older city-host posts key by their number, and saved ones keep their own address. Readers for the
gallery, list, plain and old "result-row" cards, and the post page; $0 and $1 are no price. Scam signs per site
(`TK.offSite(text, "craigslist")`): phone numbers, "text me" and email don't count; away-and-ship, shipping only,
escrow or a payment guarantee, gift cards and overpaid checks are Likely scam ("Scam? Payment trick"), a deposit
first is a "Money first?" chip, and a sign right after "no"/"not" doesn't count. The AI's scam rule says the same.
The hub's Search buttons include it once on (www.craigslist.org, which sends you to your nearest city).

Offered where it's used (2026-12-08; dabloonery asked whether it needs to be a settings switch while nobody uses it
yet): it stays opt in, because required hosts would make Chrome turn Tirekick off for every 0.58.0 user on update
until each accepts a new warning, and broad hosts nobody asked for weigh on store review. But it's no longer only in
settings: while it's off, Tirekick's page and popup show a **+ Craigslist** button beside the Search buttons that
asks the browser in the click and turns it on (and searches it, with words typed); updaters also get it on the What's
new card. Any future opt-in store (a `setting` in lib/sites.js) gets the same button with no extra code.

Real saved pages (an Albuquerque electronics search and a post, trimmed by `tests/helpers/trim-page.py craigslist`)
are `tests/fixtures/craigslist-*-real.html`; the hand-made ones stay for the older layouts and the scam signs. Left: no page test of the panel on Craigslist, since e2e can't grant an
optional host; remembering the last city for the hub's search.

Tried live in Vivaldi (dabloonery, 2026-10-28): turning it on in settings granted access and it worked on the next
page load; the live try found the new addresses (#143) and Craigslist rewriting the address's "#search=" part while
you scroll, which made the panel and marks redraw (#144). With both, scores stay put on a scrolled search.

#### How each store fits (same for all)

- **Opt in per store in settings** ("Also work on: OfferUp, Craigslist …"), requesting its hosts through `optional_host_permissions` when ticked, and registering page scripts only then. New *required* hosts would make Chrome and Vivaldi disable Tirekick on update until the user accepts.
- **Scam rules keyed by `site`** (see brief 4 for the shared rules).
- **Everywhere else:** Saved, Home, alerts, the hub's lookup, and "Try on Marketplace" becoming "Also on: eBay · Marketplace · OfferUp · …" read the table.
- **Copy:** store-neutral product copy, the supported-stores line updated in one place (voice doc, "Stores"). The privacy page lists exactly which sites are read and contacted, per store.
- **Ground rules:** read only pages the user has open; never fetch these stores in the background. Their terms limit automated collection too.

#### Files likely touched (per store)

`lib/sites.js`, `content/adapters.js`, `content/rules.js` (site-keyed scam rules), `background.js` (`SCAM_RULE` per site, image hosts), `lib/shared.js` (any remaining hard-coded hosts), `options/options.html` + `options/options.js` (opt-in switches, permission request, backup key patterns), `manifest.json` (`optional_host_permissions`), `hub/hub.js`, fixtures under `tests/fixtures/` (results, listing, layouts; trimmed real markup, no real names or photos), `tests/e2e/server.ts` and `tests/e2e/run.sh` (host mapping), an adapter test and a page test like `tests/e2e/marketplace.ts`, `README.md`, `store/PRIVACY.md`, `store/LISTING.md`, `docs/ux-spec.md`.

#### Open questions

- Which first, OfferUp or Craigslist? The plan suggests Craigslist (simpler markup). Default: Craigslist.
- Which Craigslist areas does dabloonery use? (For fixtures and the hub's default.) Albuquerque, from the saved pages.
- Mercari as a second sold reference, or eBay only? Default: eBay only at first.
- Is Poshmark wanted at all, given it's mostly apparel?
- Distance filter ("within N miles"), since OfferUp and Craigslist both show distance: worth adding?
- Vivaldi: check that optional host permission prompts appear and work in Vivaldi. Done for Craigslist (2026-10-28).

#### How to know it's done (per store)

- `tests/unit/sites.test.mjs` passes with the new entry; adapter tests read every fixture layout (title, price, total, URL, image, seller where shown).
- With the store switched off, Tirekick doesn't run there and holds no permission for it; switching on asks once and starts working on the next page load.
- On a fixture results page, tags appear on cards, a scan ranks them against eBay sold prices, saved listings and searches show the store's name, and the hub's lookup includes it.
- Store-specific scam rules behave as the plan says (Craigslist doesn't flag phone numbers; OfferUp flags pay-by-gift-card).
- Long-feed performance within budget for app-style stores.
- README, privacy page and store listing name the store and its permission. `tests/all.sh` green.
- dabloonery has tried it on the live store in Vivaldi (markup changes without notice; fixtures can't prove the live site).

---

<!-- merged from briefs/6-sync-and-export.md -->

### Brief 6: Sync and export

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests).

#### Goal

Two things, shippable separately:
1. **Export** saved listings (and optionally saved searches) to a spreadsheet file, for resellers tracking buys and margins.
2. **Sync** saved listings, saved searches and settings across the user's own browsers, with no Tirekick server.

#### User stories

- As a reseller, I want to export my saved listings with price, sold median, score and margin to a CSV, so I can track buys in my own spreadsheet.
- As someone who shops on a laptop and a desktop, I want my saved listings and settings on both, without making an account.

#### What's there today

- **Backup and restore:** Settings › Backup and your data (`options/options.js`, "Backup" section). Writes `tirekick-backup-YYYY-MM-DD.json` with settings and `BACKUP_SETS` (`saved`, `savedSearches`, `quickFilters`, `notInterested`, `listingMemory`, `codeStems`, `usage`, `stats`, `modePrefs`). API keys are left out (`SECRET`). Restore merges collections (never deletes), cleans every setting through `TKShared.cleanSetting`, and rebuilds unsafe addresses (`cleanSaved`, `cleanSearches`, `TKShared.safeUrl`). Accepts `app: "tirekick"` and `"second-look"`.
- **Delete everything** (asks first). Uninstalling deletes everything.
- Everything lives in `chrome.storage.local`. No `storage.sync` use today, no server, no account (ground rule).
- Saved listing record: `{ t, u, img, p0, a0, p, a }`; scores for a listing are cached in the scans cache, not on the saved record.

#### Part 1: Export (small, do first)

- A **Download a spreadsheet (CSV)** button in Settings › Backup and your data, and a smaller one on the Saved tab.
- Columns (dates as `YYYY-MM-DD` so every spreadsheet parses them): store, title, link, price when saved, price now, change, saved on, last seen, score, verdict, sold median, margin (Reseller mode), notes, listing key. Score and sold median come from the latest scan cached for that key if any; empty otherwise.
- Proper CSV: quote every field, double inner quotes, UTF-8 with BOM so Excel opens it right, and **guard against formula injection** (a title starting with `=`, `+`, `-`, `@`, tab or CR gets a leading `'`): titles come from web pages.
- Optional second file or sheet for saved searches (query, store, link, saved on, last visit, listings at your price).
- Pure function `TKShared.toCsv(rows, columns)` in `lib/shared.js`, unit tested.

#### Part 2: Sync (medium, needs a decision)

**Recommended: the browser's own sync, `chrome.storage.sync`, opt in.** No server, so it keeps the ground rules. The user's browser account carries it.
- Limits are tight: about 100 KB total, 8 KB per item, 512 items, and write rate limits (about 120 a minute, 1,800 an hour). So sync only small things: settings (minus API keys, unless the user ticks "also sync my keys", default off), `savedSearches`, `quickFilters`, `modePrefs`, and saved listings in a compact form (key, title cut to ~80 characters, price when saved, saved on), chunked across items. Not `listingMemory`, `codeStems`, `usage` or scans (too big, and local by nature).
- Merge like restore does: union of saved items and searches, newest setting wins, deletes carried as tombstones for 30 days so a removal on one computer doesn't come back from the other.
- Writes batched and debounced (a few seconds) to stay under the rate limits.
- A switch "Sync saved listings and settings through your browser account", off by default, with a line on what is and isn't synced, and the current size used.

**Vivaldi is the risk.** Vivaldi has its own sync (Vivaldi account), and it isn't clear that it carries `chrome.storage.sync` data for extensions. If it doesn't, `storage.sync` silently stays local in Vivaldi. **The agent must check this first** (on dabloonery's Vivaldi, two profiles or two computers signed into the same Vivaldi account) and report before building. If it doesn't work in Vivaldi, the fallback is a **sync file**: export a backup to a folder the user already syncs (Dropbox, Syncthing, a cloud drive) and restore from it, with a one-click "Restore the newest backup from my sync folder" via the File System Access API (`showDirectoryPicker`, permission kept per folder). No server either way.

#### Files likely touched

`lib/shared.js` (`toCsv`, sync merge helpers, settings the sync carries), `options/options.html` + `options/options.js` (buttons, switch, status, size), `content/panel.js` (Saved tab export button; listen to sync changes), `background.js` (sync writer, debounce, `chrome.storage.onChanged` for `sync`), `manifest.json` (none for `storage.sync`, it's covered by `storage`), `tests/unit/shared.test.mjs` (CSV quoting and injection, merge and tombstones), `tests/e2e/features.ts` or `tests/opts.test.js` (export downloads a file with the right rows), `store/PRIVACY.md` (sync goes through the user's browser account; Tirekick runs no server), `docs/ux-spec.md`.

#### Open questions

- Does Vivaldi sync `chrome.storage.sync`? (Must be checked first; decides the design.)
- Sync API keys at all? Default: no, with an opt in.
- Which columns matter most to dabloonery as a reseller? Default list above.
- Export to `.xlsx` too? Default: CSV only; every spreadsheet opens it.

#### How to know it's done

- **Export:** the CSV opens cleanly in a spreadsheet (LibreOffice and Google Sheets), titles with commas, quotes, emoji and a leading `=` come through as text, and every saved listing is a row. Unit tests for `toCsv`.
- **Sync:** with the switch on in two profiles, saving a listing or search on one appears on the other; removing it stays removed; settings follow; keys don't unless opted in; the size shown stays under the limit with 200 saved listings. Off by default, and turning it off stops writes.
- Vivaldi result reported to dabloonery before Part 2 is built, and the chosen route works in Vivaldi.
- Privacy page updated. `tests/all.sh` green.

---

### Brief 7: Built-in browser AI

Read [the briefs intro](#read-this-before-any-brief) first (ground rules, Vivaldi, copy, tests). Decided with dabloonery
on 2026-10-14: a priority, first in line after the 1.0.0 launch, and it should cover any browser that ships a model.

#### Goal

A free AI model with no key and no setup, wherever the browser has one built in, so scoring works the moment
Tirekick is installed. The API key and Ollama stay, as the choice for deeper analysis and for browsers without a
model.

#### What browsers have (check again before building)

| Browser | What it has | Notes |
|---|---|---|
| Chrome | The Prompt API (`LanguageModel`) with Gemini Nano, for extensions since Chrome 138 | Needs about 22 GB of free disk and a decent graphics card or 16 GB of RAM; downloads the model on first use; can take images |
| Edge | The same API, with Microsoft's own model | One piece of code covers both |
| Firefox | A different, experimental API | Later, if Tirekick goes to Firefox |
| Vivaldi | None | dabloonery's browser: Claude or Ollama as now |

Sources: [Chrome's Prompt API](https://developer.chrome.com/docs/ai/prompt-api),
[Edge's Prompt API](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api).

#### How it would fit

- **A model choice, "Built into this browser (free)"**, offered only when a feature check finds one
  (`LanguageModel.availability()` is "available" or "downloadable"). Any browser that adds the same API gets it with
  no change. Where there's none, settings says so in one line and offers the other choices.
- **New installs start on it** when it's there, so the welcome card asks for nothing; the key becomes optional.
  Existing installs keep their model and see it offered.
- **Quick scoring with it; deep analysis with a bigger model when one is set up.** Scans send short batches and ask
  for the scan's JSON shape through `responseConstraint`. Analyze and photo checks use it only when nothing else is
  set up, and say it's a small model.
- **The download**: when availability is "downloadable", one button starts it, with its size, and progress in the
  status line. Nothing downloads without a click.
- **Where it runs**: check which extension contexts can call it (the background worker, or an offscreen page) and
  keep one queue, like the paid services. It costs nothing, so spend stays at $0 and the footer says "free, on this
  computer".
- **Privacy**: nothing leaves the computer, the same as Ollama; the privacy page and listing say so.

#### How to know it's done

- With the API present (a stub in the tests, the real thing in Chrome by hand), the choice appears, scans run
  through it, and spend stays at $0. Without it, the choice doesn't appear and nothing changes.
- A batch of the mock scans scored by Gemini Nano in Chrome is compared with Haiku's on the same listings, and the
  README says honestly how they differ.
- dabloonery has tried it in Chrome; in Vivaldi the choice doesn't appear and nothing breaks.

### Brief 8: Price data beyond eBay sold listings

Added 2026-10-15. dabloonery: worth it "if it also makes the product better". Plan only; nothing built.

#### Why
The "typical price" today comes only from recent eBay sold listings (`lib/sold.js`). That fails in three common cases:
local pickup items that rarely sell on eBay (furniture, appliances, bikes), very new or niche items with
few sales, and regional prices (Marketplace in a big city vs. eBay's national market). In those cases the
chip is missing or misleading, and the free read says nothing.

#### Options, best first
1. **Asking prices you've already seen (recommended first).** `listingMemory` already keeps the price of
   every listing on the pages you looked at, for 90 days. A "typical asking price" from those (median of at
   least 8 similar titles, same store, same area when the page says it) fills the gap when eBay has too few
   sales. It costs nothing, fetches nothing, and keeps to the ground rules. Asking prices run higher than
   selling prices, so the chip must say so: "about typical asking price", never "typical", and the tooltip
   names the source. Matching "similar" reuses the sold-price query words.
2. **Sold prices from the next stores as they're added (Brief 5).** Mercari and others show sold listings on
   their own search pages. When a store is added, its sold results are read from pages you open, the same
   way the eBay ones are, and pooled with eBay's into one typical price with the sources listed.
3. **Not recommended: paid price APIs** (for example, collectibles or electronics price guides). They need
   keys, cost money, cover narrow categories, and would send your searches to another company.

#### How to know it helps
Before building, take 30 real Marketplace listings dabloonery looked at and compare three things: the eBay sold
typical price, the asking-price typical from `listingMemory`, and what dabloonery judges each item is worth. Build
option 1 only if it gives a sensible number for clearly more of them without making the eBay cases worse.

#### Size and files
Small to medium: `content/rules.js` (a pure `askingTypical`, unit tested), `content/panel.js` (chip and
tooltip wording), `lib/shared.js` (nothing new in storage). One PR, light and dark screenshots.

### Brief 9: More browsers

Added 2026-10-15 (dabloonery: platform-agnostic plans belong here). Scoped against the code on 2026-10-27; the
Firefox code and both zips built 2026-11-02 ([status](#firefox-built-2026-11-02)). **When:** after the "Prices by version" work merges and Craigslist has been tried on real pages
(dabloonery, 2026-10-27). Do Edge first (a listing only), then Firefox.

**Edge (small, a listing).** Chrome, Vivaldi, Brave, Opera and Edge are all Chromium and load the same zip, so there
is no code change. Edge has its own free store (Microsoft Partner Center): upload the same `dist/` zip, copy the
listing from `store/LISTING.md`, the privacy policy link and the same screenshots. Before the upload, load the zip
in Edge and run the store-upload click-through (an eBay search, the panel, a scan, Marketplace, settings, backup and
restore) plus the Vivaldi checks (icon and badge, Alt+Shift+L, right-click entries). About half a day, most of it
the store forms. Nothing goes up without dabloonery's OK, the same as the Chrome Web Store.

**Firefox (medium, about four small PRs plus testing).** Firefox runs Manifest V3 and answers `chrome.*` with
promises, so most of the code runs as is. What has to change, found by checking every `chrome.*` call and the
manifest:

1. **Manifest.** Add `"background": { "scripts": ["lib/sites.js", "lib/shared.js", "background.js"] }` beside
   `service_worker` (Chrome uses the worker, Firefox the scripts), and `browser_specific_settings.gecko` with an
   id (`tirekick@tirekick.app`), `strict_min_version: "140.0"` (the current ESR) and `data_collection_permissions`
   (addons.mozilla.org requires it for new add-ons; the answer comes from `store/PRIVACY.md`: listing text goes
   only to the AI service the user sets up, and to nothing of ours). Chrome before 121 refuses a manifest with
   `background.scripts`, so `minimum_chrome_version` goes from 116 to 121 (January 2024) in the same PR. One
   manifest for both keeps "loads unpacked as is"; `scripts/pack.mjs` learns to check the new keys.
2. **Background start.** `background.js` begins with `importScripts(...)`, which a Firefox event page doesn't
   have: guard it (`if (typeof importScripts === "function")`), since the manifest's `scripts` list already loads
   both files first. The page can now be unloaded and woken like the worker, so nothing else changes there.
3. **Asking for access in the click.** Firefox only shows the permission prompt if `permissions.request` is
   called directly in the click, with no `await` before it. `options/options.js` awaits `permissions.contains`
   first when testing a custom AI address (line ~44), so in Firefox that request is refused without a prompt.
   Call `request` first (it returns at once when access is already there). The Craigslist switch (`siteAccess`)
   already asks first and is fine.
4. **Fixed host access can be off.** Firefox shows the listed sites (eBay, Facebook, the AI services) at install,
   but the user can take any of them away later in the add-on's settings. `sitesInUse` should check
   `permissions.contains` for every store, not only opt-in ones, and Home should show the same kind of note as the
   layout watch: "Firefox isn't letting Tirekick read eBay pages" with a button that asks again.
5. **Missing or different calls.** `chrome.runtime.getContexts` (used by `openHome` to find an open Tirekick
   tab) isn't in Firefox: it throws before the `.catch`, so guard it and fall back to opening a new tab (or
   `chrome.extension.getViews({ type: "tab" })`, which Firefox event pages have). `action.openPopup` may refuse
   outside a click; the code already falls back to the Home tab. `scripting.registerContentScripts` with
   `persistAcrossSessions` works; `onStartup` already registers again. Context menus, `setPopup` per tab,
   badges, `commands`, `unlimitedStorage`, `OffscreenCanvas` and `AbortSignal.any` are all in Firefox 140.
6. **Check by hand, change only if broken.** The sold-price fetches send eBay cookies (`credentials:
   "include"`) from the background: confirm Firefox sends them and eBay answers the same page. The shadow-DOM
   panel, the bundled font and clipboard copy should work; confirm on the fixtures. Firefox's own container tabs
   and private windows: the panel should run there only if the user allows the add-on in private windows.

**Tests.** The unit tests and `deno task eval` don't touch a browser and stay as they are. The fixture pages and
e2e drive Chrome through the DevTools protocol and `--host-resolver-rules`; Firefox has neither, so start with:

- `web-ext lint` (run with `deno run npm:web-ext lint`) added to `tests/all.sh`, which catches manifest and API
  mistakes without a browser.
- A small Firefox smoke run (`tests/e2e/firefox.ts`) through geckodriver's WebDriver BiDi: install the add-on
  from the folder, point the fake stores at it with a PAC file (instead of the host mapping), then load an eBay
  search and a listing and check the free marks, Scan with the fake AI, Saved and a restore. Grow it only if
  Firefox users show up.
- A by-hand checklist (the "How to know it's done" list below) in Firefox before each addons.mozilla.org upload.

(Built 2026-11-21 a little differently: no geckodriver or PAC file. See [below](#firefox-run-in-firefox-2026-11-21).)

**Store (addons.mozilla.org).** Free account, no fee. Upload the same zip; the reviewers can read the code as is
(no build step, so no source upload is needed). Copy the listing from `store/LISTING.md`, link the privacy policy,
and answer the data questions to match `data_collection_permissions`. Review takes from minutes to a few days.
Firefox keeps the same `gecko.id` across updates, so saved data stays put. Each upload gets the same steps as
"Chrome Web Store: each upload" and waits on dabloonery's OK.

#### Firefox: built 2026-11-02

Items 1 to 3 and 5 are in one PR; item 4 in the next (a note on Home when the browser won't let Tirekick read eBay
or Facebook, with "Allow again"; it covers Chrome's site access setting too; test `tests/e2e/access.ts`). The
cloud machine where this was built has no Firefox, so none of it has run in Firefox yet: dabloonery checks it by
hand. What changed:

- `manifest.json` in the folder stays Chrome's. The plan was one manifest with both browsers' keys, but Chrome and
  Vivaldi list `background.scripts` under Errors ("requires manifest version of 2 or lower"; dabloonery saw it on
  2026-11-03), so the Firefox keys moved into `scripts/pack.mjs` and `minimum_chrome_version` stays 116.
- `deno task pack` writes two zips: `tirekick-<version>.zip` for Chrome, Edge and every other Chromium browser,
  and `tirekick-<version>-firefox.zip`, whose manifest has `background.scripts` (the files `background.js`
  imports, then itself) in place of the worker and `browser_specific_settings.gecko` (the id, Firefox 140 or
  later, and the data question: none required, "website content" optional). It fails if either key turns up in
  the folder's manifest. Firefox loads the zip, not the folder.
- `background.js` calls `importScripts` only where it exists, and `openHome` opens a new tab where
  `runtime.getContexts` is missing.
- Settings asks for a custom AI address first thing in the Test click, so Firefox shows the prompt.
- Turning on the AI in settings (the switch, or "Everything") asks Firefox once to let listing text go to an AI
  service; saying no leaves the AI off. Turning it off gives that back. Other browsers aren't asked. An AI turned
  on another way (a restored backup) is covered since 2026-11-21: the background refuses every AI call in Firefox
  until that yes is given.
- CI runs `web-ext lint` on the Firefox zip.

The by-hand checks in Firefox (dabloonery, before the first addons.mozilla.org upload):

- [ ] It loads at `about:debugging` with no errors on the add-on's page, and the toolbar icon opens the popup.
- [ ] An eBay search: the panel opens, the free marks and prices show, Saved works. A listing page.
- [ ] Marketplace: a search and a listing.
- [ ] Settings: turn on the AI (Firefox asks about website content), test a key, run a Scan.
- [ ] A custom address (an OpenAI-style service on another address): the Test button brings up Firefox's prompt.
- [ ] Sold prices from a Marketplace tab with no eBay tab open (the background fetch with eBay cookies; item 6).
- [ ] The pause switch, Home in a tab ("Open Tirekick's page"), a backup and a restore.
- [ ] Craigslist on, from settings (Firefox's prompt), and a Craigslist search.
- [ ] In the add-on's Permissions (about:addons), turn off eBay: Home says "Tirekick can't read eBay", eBay pages
      show nothing, and Allow again brings it back (the eBay tabs already open get the panel without a reload).
- [ ] A private window: nothing runs there unless the add-on is allowed in private windows.

#### Firefox: run in Firefox 2026-11-21

The first run in real Firefox (140 ESR, the oldest the zip allows, and 160), in the cloud. Firefox came from
conda-forge's `firefox` package (download.mozilla.org is blocked there); GitHub's runner has Firefox already.

- **Found:** the panel and card tags never showed in Firefox, on any store page. Two causes, both about how Firefox
  runs page scripts (each in its own sandbox, where `globalThis` is not `window`): `lib/sites.js` put `TKSites` on
  `globalThis` and `content/adapters.js` read `window.TKSites` ("Sites is undefined"); and
  `(window.requestIdleCallback || setTimeout)(loadFonts)` in `content/panel.js` calls the function without the
  window as `this`, which Firefox refuses. Fixed: the shared names go on `self`, like `TKShared` and `TKTheme`.
- **Added:** the AI guard above (no AI call in Firefox without the website-content yes).
- **Test:** `tests/e2e/firefox.sh` builds the zips, starts headless Firefox with a fresh profile (the store hosts
  mapped to the fake server by preferences), installs the Firefox zip as a temporary add-on (Firefox's remote
  debugging protocol, as `web-ext run` does) and runs `tests/e2e/firefox.ts` over WebDriver BiDi (built into
  Firefox; helpers in `tests/e2e/bidi.ts`). It checks the event page, eBay and Facebook pages, a real sold-price
  lookup, a listing page, Saved and the popup's pause switch, Craigslist's optional access, the AI switch asking
  about website content (a real mouse click, as Firefox wants), a scan against the fake AI, the refusal without
  that yes, and no errors. Part of `deno task test`; skipped where there's no Firefox (`FIREFOX_BIN` picks one).
- Still by hand: the toolbar icon, the right-click entry, the custom-address prompt, a backup and restore, the
  add-on's permissions in about:addons, private windows, and the real eBay and Facebook (the list above).

**Effort.** Edge: half a day, no code. Firefox: items 1 to 5 are about four small PRs (a day or two together),
the Firefox smoke test another day, then a by-hand pass and the listing.

**Phones are off the roadmap for now** (dabloonery, 2026-11-04): no Firefox for Android, Safari on iPhone or other
mobile browser work. Most phone shopping happens in the eBay and Facebook apps, which no extension can reach, and
the mobile sites would need their own adapters. Desktop Safari below stays as it was.

*2026-11-27 (dabloonery): reopened as a separate phone web app, not a mobile extension.* The researched plan: an
installable web app on the website with the workbench's no-AI tools (flip math, seller questions, safety checklist,
scam signs in pasted text, the Bought and Sold ledger, export and import). The Facebook and eBay apps share links with
no price, and following them would mean fetching from the stores. No server reads eBay (ground rules), and eBay's
sold-price API is a restricted release, so it isn't counted on: a page on the phone can't look up sold prices itself.
*2026-11-28 (dabloonery): "begin the phone version". Vinted waits for a plan of its own, with other platforms.*

Steps, one PR each:

*2026-11-28 (dabloonery): screenshots were never the idea; dropped (no screenshot reading). The phone version is the
sell helper: name the thing, or take a photo of it, and get what to list it for and where.*

- **Step 1a, the phone workbench** (built 2026-11-28): `site/app/`, published at tirekick.app/app/. The flip check
  with a sold price you type (marked rough, with a "See its eBay sales" link), the finds from Weighing up to Sold
  with the profit and totals, questions for the seller and the safety checklist to copy, **Save a copy** (the share
  sheet on a phone, the backup file shape Tirekick's settings restore) and opening a copy or a computer backup (its
  finds only, through `TKShared.cleanBackup`). Kept in `localStorage` with `navigator.storage.persist()`; installable
  (manifest, an iPhone Home Screen nudge, Android's install prompt); offline through `sw.js` (network first, its own
  files only). It runs copies of `lib/sites.js`, `content/rules.js`, `lib/shared.js` and `lib/theme.js` in
  `site/app/lib/` (`deno task phone:sync`; `tests/unit/phone.test.mjs` fails when one differs, and checks nothing in
  it fetches). Content policy in the page: scripts and connections only to itself. Icons from `scripts/icons.mjs`.
  Test: `tests/e2e/phone.ts` at phone size, offline included, with no request anywhere else.
- **Step 1b, scam signs and sharing in** (built 2026-11-28): paste a listing's text and the extension's own checks
  run on it: off-site contact (`TK.offSite`, Craigslist's rules when ticked), a code at the end of the title
  (`TK.titleCode`) and an asking price under 55% of what pickup leaves against the typed sold price, with the
  reason the listing gives (`TKRules.cheapReason`). `content/adapters.js` is copied in too (only its text checks are
  used; it reads no page unless asked). Installed on Android, the manifest's share target puts Tirekick in the share
  sheet: words go to the scam check, a title to the words, and a shared link is kept as the next find's note. Nothing
  is opened or fetched. Tests in `tests/e2e/phone.ts`.
- **Step 2a, Sell something on the phone** (built 2026-11-28): first on the page. The words with `TKRules.sellAsks`
  as you type, a sold price you type (a "See its eBay sales" link for the words), Paid and Local pickup only, then
  `sellPrices` (list at, sell fast, your lowest, each with what you keep), `sellWhere`, `sellTitle` with Copy, and
  `sellTips`; Add to workbench keeps it as Listed, as on the computer. Tests in `tests/e2e/phone.ts`.
- **Step 2b, where the price comes from, and From a photo** (built 2026-11-30; dabloonery chose "AI estimate, labeled,
  plus eBay check" on 2026-11-30): a **Your AI** card takes your own Claude API key (off until you save one; kept in
  `localStorage` as `tirekick.ai`, never in a saved copy). Then Sell something has **Estimate with your AI** (the
  words only go; beside Sells for it shows "Your AI's estimate: about $X (usually $L to $H)", what the price depends
  on, and "It's not from real sales, so it doesn't go in Sells for", with a link to the sold listings; Sells for stays
  empty until you type a price (changed 2026-12-05, dabloonery: it used to fill Sells for, which the sell helper's one
  rule rules out); a typed price equal to the estimate says so, and Add to workbench then notes it; changing the words
  takes the estimate away; an AI that doesn't know the price gives none) and **From a photo** (shrunk to a 1024-pixel JPEG, `NAME_PROMPT` as on Tirekick's page,
  `TKShared.photoName`; fills the words, never the price). `site/app/ai.js` is the only file that sends anything, and
  only to api.anthropic.com when you press one of those buttons; the content policy's `connect-src` allows only that,
  and `tests/unit/phone.test.mjs` checks it. Claude only (OpenAI and Ollama aren't offered on the phone). Tests in
  `tests/e2e/phone.ts` answer the Claude API through CDP `Fetch`.

- **Safari (large).** Needs Apple's Safari Web Extension converter, an Xcode wrapper app, a Mac to build on and
  the $99 a year Apple developer program, and ships through the App Store. Host permissions are granted per site by
  the user. Worth it only after Firefox, if people ask.
- **How to know it's done:** per browser, the free marks, Scan, Saved, the popup and a restore from backup work on
  the eBay and Marketplace fixtures (and Craigslist once it's on); the README and `store/LISTING.md` say which
  browsers are supported.

### Brief 10: More AI options

Added 2026-10-15. Plan only. 0.40.0 already made the choice even: one "AI service" menu lists every service side by
side, and a fresh install picks none. What's left:

- **Quality presets for every service.** The panel's Thrifty, Balanced and Thorough menu only exists for Claude
  today. Give each preset service (OpenAI, Gemini, OpenRouter and the rest) its own cheap and strong model pair, kept
  in one table, so every service gets the same menu. Small.
- **Built-in browser AI:** Brief 7 (Gemini Nano in Chrome, Edge's own model). First after 1.0.0.
- **Local models:** Ollama and LM Studio work today. Add a short "which model to pull" note in settings, measured
  on the mock scans, and a clear message when the local server isn't running. Small.
- **Native Gemini API** only if the OpenAI-style address falls short (photos, structured answers); otherwise keep
  one code path.
- **How to know it's done:** with each service set up against the mock server, the panel menu offers the same three
  choices, and scans, Analyze and photo checks work.

### Brief 11: Side panel mode

Added 2026-10-15 from an outside UI audit. Idea only, not planned yet. On 1366×768 and 1280×800 laptops the
380px drawer covers one or two columns of listings; Chrome's side panel would sit beside the page instead of over it.

- **What:** an optional "Open in the side panel" setting that shows the same three tabs (Home, This page, Saved) in
  `chrome.sidePanel`, talking to the page script by message for the page's listings and flashing a card.
- **Costs:** a new `sidePanel` permission (needs its reason in `store/LISTING.md` and the security review), and the
  panel's views must run outside the page, which is most of the work.
- **Vivaldi:** it doesn't offer Chrome's side panel API the same way, so the on-page drawer stays the default and
  the fallback everywhere. Check there before building.
- **How to know it's done:** with the setting on, a 1280px-wide eBay search shows every column, the panel's rows
  still flash their cards, and with it off nothing changes.

### Brief 12: Choose what Tirekick shows

Added 2026-10-23. Plan only, nothing built yet; the decisions for dabloonery are at the end. dabloonery's idea
(2026-10-23): some people may want Tirekick for the scam check only, "or something like that". Read
[the briefs intro](#read-this-before-any-brief) first.

#### Goal

Let someone pick how much Tirekick does on a store page, from "just warn me about scams" to everything, in one
choice at the top of settings, without making the scam check easier to lose by accident.

#### What people can turn on and off today

| Setting (`background.js` `DEFAULTS`) | Where | What it does |
|---|---|---|
| `useSoldComps` (on) | Settings, On the page | eBay sold lookups, so every price word and the "Too cheap?" and "Likely scam: typical is…" price marks |
| `autoMarks` (on) | Settings, Filters and marks | All chips on cards before a scan: scam marks, price words, New to you, drops, auctions, lots, seller warnings |
| `showTab` (on) | Settings, On the page | The slim tab on store pages; off, Tirekick loads only from the toolbar icon |
| `paused` (off) | Toolbar popup, Settings, On the page | Nothing on store pages until it's turned back on ([Pause switch](#pause-switch), 2026-11-02) |
| `autoScan` (off) | Settings and the panel | AI scores new listings as they load |
| AI service (none) | Settings, AI scores | With none chosen the AI parts stay as quiet invitations; nothing turns them off |
| `filterWords`, `minSellerRatings`, `minSellerPct` | Settings, Filters and marks | What gets filtered out, when a seller gets a warning |
| `theme`, `interests`, `feePct`, `monthlyBudget`, `batchSize` | Settings | Look, judging, Reseller fees, spending |
| Buyer / Reseller, Skipped Show / Dim / Hide, sort, filter bar | The panel, per mode | Kept per mode in `modePrefs` |

**A gap found while reading the code.** Turning off `autoMarks` takes every chip off the cards, scam marks
included (`decorate` in `content/panel.js` returns before `chipEls`), but a likely scam is still grayed out
(`fadeParts` with `likelyScam`). So the card goes gray with no reason on it. The panel's rows and the listing page
still show the warning (both call `chipsFor` without checking `autoMarks`). Part 1 below fixes this either way.

#### The proposal: three focuses, plus switches

One choice, **What should Tirekick do?**, as the first section of settings (before On the page), three cards side
by side with the current one outlined:

| Focus | What you see | What stays off |
|---|---|---|
| **Everything** (default, today's behavior) | Scam marks, price words, every other mark, AI parts once an AI is set up | Nothing |
| **Scam check only** | Scam marks on cards (reposted, code in title, off-site contact, same photo, "Too cheap?" and "Likely scam: typical is…", seller warnings, same title), the panel's list, Save and Hide on hover | Price words ("Good price", "Above typical"), New to you, drops, auctions, lots, offers, the offer helper, AI parts |
| **No AI** | Everything that works without the AI | Scan, auto-scan, Analyze's AI verdict, Search ideas, the photo check menu, the quality menu and spending in the footer |

Under the cards, a fold **Choose each part** holds the switches the focuses are made of. Changing one makes the
focus read **Custom**; picking a focus sets the switches again. The switches:

| New setting | Default | Covers |
|---|---|---|
| `markScams` | on | The scam group of chips and the graying of likely scams |
| `markPrices` | on | Price words, "Under typical: reason", "Not the item, no price", "No price check" |
| `markOther` | on | New to you, drops, auctions, lots, offers, "At your $" |
| `useAI` | off (opt-in, dabloonery, 2026-10-23) | Every AI surface listed under No AI. Keys and models stay stored, so turning it back on needs nothing else |
| `markLimit` | 3 | Chips per card: **3** (today) or **1**, the most important one (a scam mark always comes first) |
| `useSoldComps` | on | Unchanged, moved into the fold |

`autoMarks` goes away (see "Storage" below).

#### What stays on for safety

- **No focus turns the scam check off.** Scam check only is the scam check; Everything and No AI keep it too.
- **Turning `markScams` off is its own choice**, with a plain confirm: "Cards won't say when a listing looks like a
  scam. The panel and the listing page still will." Even then the panel's rows and the listing page keep their
  warnings, and the panel's page line counts them ("2 likely scams on this page"). Nothing hides them everywhere.
- **The judging doesn't change.** `content/rules.js` and the prompts run the same in every focus: `likelyScam`,
  `tooCheap`, `priceVerdict` and the eval (`tests/eval/`) give the same answers. A focus only changes what's drawn,
  so the eval numbers stay as they are.
- **Scam check only keeps the eBay sold lookups.** "Too cheap?" and "Likely scam: typical is…" from price are among the
  strongest signs, and they need a typical price. The price itself just isn't shown as a word unless it's a
  warning. Someone who turns `useSoldComps` off in the fold gets a one-line note that price-based scam marks stop too.
- `markLimit` 1 keeps the order `chipsFor` already uses: scam marks first, so the one chip left is the warning.

#### How it maps to the code

- **`content/panel.js` `chipsFor`**: give each chip a group (`scam`, `price`, `other`) as a fourth field, filter by
  the switches, then `slice(0, markLimit)` instead of `slice(0, 3)`. `decorate` drops its `autoMarks` early return;
  `sigOf` and the `storage.onChanged` list (`loadPrefs`) take the new keys so open tabs redraw at once. `fadeParts`
  and `isSkip` follow `markScams` for the graying only.
- **AI off** (`useAI` false): the panel hides the Scan block, the auto-scan switch, Search ideas, Analyze's AI
  button and the footer model menu and spend; Home drops the "add an AI" step. `background.js` skips the "Check this
  photo" menu entry, and its AI handlers in `HANDLERS` (`rankBatch`, `analyzeListing`, `suggestSearches`, `checkPhoto`) refuse with "AI is turned off
  in settings", so nothing reaches a service even from an old tab. `autoScan` is ignored while it's off.
- **Scam check only** also hides the panel's price-only parts: the Typical price button and hover chip stay (they
  feed the scam marks), the offer helper and the margin sort go.
- **`options/`**: the focus cards and the fold in `options.html`; `options.js` works out Everything / Scam check
  only / No AI / Custom from the switches, and the status card says the focus ("Ready: scam check only").
- **`content/rules.js`**: unchanged, apart from a small pure `TKRules.focusOf(settings)` and its opposite
  `TKRules.focusSettings(name)`, so the options page and the panel agree and the mapping has unit tests.
- **Storage**: new keys in `DEFAULTS`, and `TKShared.upgradeStorage` (with `STORAGE_VERSION` 4) turns
  `autoMarks: false` into `markPrices: false, markOther: false, markScams: true` and removes `autoMarks`. Restore
  accepts a backup that still has `autoMarks` and maps it the same way.

#### Order of PRs

1. **Mark groups and the safety fix** (merged 2026-10-23, #113, with the recommended answers below; dabloonery hasn't
   answered the questions one by one, so any of them can still change): the chip groups, the three `mark*` switches, `markLimit`, the storage
   upgrade, the fold in settings (no focus cards yet). Fixture tests that each switch removes only its group, and
   that a likely scam keeps its chip with `markPrices` and `markOther` off.
2. **AI off** (built 2026-10-23; the switch sits at the top of AI scores in settings until PR 3 moves it into the fold): `useAI` and every surface above, with the background refusing AI calls. An e2e check that with it
   off a store page and a listing page make no call to the fake AI server.
3. **Focus cards** (built 2026-10-23): the three cards, Custom, `TKRules.FOCUS` and `focusOf` with unit tests, README
   "Everyday use", `docs/ux-spec.md`. Changed from the plan while building: the third focus is called **Without the
   AI** (a focus named "No AI" reads like a claim about Tirekick, which the wording rule rules out); the switches
   stay in Filters and marks and AI scores, next to what they change, instead of moving into a fold; and with
   price words off the panel's rows drop their free price read and the listing page drops the offer helper, which
   is worked out from the same prices. Store listing copy can name the focuses if dabloonery wants.
4. **AI opt-in** (dabloonery, 2026-10-23: "the ai features should be opt in not opt out"): `useAI` starts off, so a
   new install is on **Without the AI** and nothing reaches an AI service until **Use an AI** is turned on (or
   **Everything, with AI scores** is picked). The storage upgrade to version 5 turns it on for installs that already
   had an AI set up (a key, a chosen service or model), so nobody who opted in loses their scores. The focus cards now
   list Without the AI first; the settings banner, Home's Getting started, the panel welcome, README and site say the
   AI is off until you turn it on.

Small to medium in all. No new permission, nothing new read or sent, so `store/PRIVACY.md` doesn't change.

#### Open questions (for dabloonery)

1. Are the three focuses right: **Everything**, **Scam check only**, **No AI**? (Recommended. A "Prices only"
   focus was left out: hiding scam marks shouldn't be a one-click preset.)
2. People who turned off "Mark cards before you scan": after the upgrade their cards show scam marks again, and
   nothing else. (Recommended, with a one-time note on Home; the other way keeps gray cards with no reason.)
3. Scam check only keeps the eBay sold lookups for the price-based scam marks. (Recommended.)
4. Can scam marks on cards be turned off at all, behind the confirm? (Recommended yes; the panel and listing page
   still warn.)
5. Ask on first run which focus someone wants, or leave it in settings? (Recommended: settings only for now; the
   getting-started steps can link to it.)

#### How to know it's done

- Each focus on the eBay and Marketplace fixtures shows exactly its groups, and switching focus redraws open tabs
  without a reload.
- With No AI, no request reaches the fake AI server from any page or menu.
- A likely scam is never gray without its reason on the card unless `markScams` is off, and then the panel says it.
- `deno task test` green, the eval's numbers unchanged, and dabloonery checks Scam check only in Vivaldi.

### Brief 13: Filters that set the store's own

Added 2026-10-23. dabloonery's direction (2026-10-23): keep Tirekick's filters, and where the store has the same
filter, have Tirekick's set the store's own; also rethink which filters are useful and which are missing. This
replaces item 3 ("Filters. Match the sites' own") in [After real use](#after-real-use-2026-10-16). Read
[the briefs intro](#read-this-before-any-brief) first.

#### Why not copy the stores' filters into Tirekick

A store's filter works on all of its results; Tirekick's can only work on the cards already on the page. A copy of
"Buy It Now only" in Tirekick would hide auctions from 60 cards and leave the next page full of them, and each copy
is one more thing the card readers must get right when a store changes its markup. A store's page address is far
steadier than its markup, and when a store stops honoring a setting, nothing breaks: the results just aren't
narrowed.

#### What's there today, and what each part becomes

| Tirekick filter | The store has it? | Becomes |
|---|---|---|
| Words (`dmg -case`, `a/b`, `"phrase"`) | eBay's search takes `-word`; Marketplace doesn't | Stays Tirekick's own. It also matches the card's text, and putting it into the store's search words would change which saved search the page is |
| $ min to max, shipping included | Both (`_udlo`/`_udhi`; `minPrice`/`maxPrice`), on the item price | **Sets the store's**, and Tirekick still trims by price with shipping, which the stores don't |
| New only (not seen before) | No | Stays Tirekick's own |
| Hide broken / Broken only | eBay's "For parts or not working" condition is close, but sellers file broken things as Used | Stays Tirekick's own (it reads the words) |
| Hide off-topic | No | Stays Tirekick's own |
| Your price ≤ $ | No (it marks, it doesn't filter) | Stays |
| Skips and scams: Show / Dim / Hide | No | Stays; this is what only Tirekick can do |
| Sort (the panel's list) | Both have a sort, which decides which listings load | Stays the list's sort; see open question 2 |
| Words in settings (always filter) | No | Stays |

#### Missing filters, to add as store settings

A row **On eBay** or **On Marketplace** in the Filter box, below the price, with the settings that store has. Each
one changes the page address (the same as using the store's own menu), and the store does the filtering:

| Filter | eBay | Marketplace | Why it helps |
|---|---|---|---|
| Condition: New, Used, For parts | `LH_ItemCondition=1000`, `3000`, `7000` (joined with `\|`) | `itemCondition=new`, `used_like_new,used_good,used_fair` | Asked for most; the stores do it across all results |
| Buy It Now or Auction | `LH_BIN=1` / `LH_Auction=1` | none | An auction's bid isn't a price, so these get no price check and no "Too cheap?" mark |
| Free shipping | `LH_FS=1` | none | Prices compare better when shipping is known |
| Shipping or Pickup | none | `deliveryMethod=shipping` / `local_pick_up` | Pickup means you see it working before you pay |
| Listed in the last day, week, month | none | `daysSinceListed=1`, `7`, `30` | Old listings on Marketplace are often already sold |
| US only | `LH_PrefLoc=1` | none | Listings from abroad, priced in another currency, get no price check today ("Other currency, no price") |

And one Tirekick-only filter that's missing: **Hide parts and accessories** for listings Tirekick reads as a game,
case or part for what you searched (`f.accessory` from `TKRules.accessoryOf`, the "Not the item, no price" chip). A minimum
price does this crudely now.

Left out on purpose: distance (Marketplace keeps it with the location you set, not in the address in a way we can
confirm), returns accepted, seller ratings as a filter (Tirekick warns instead), and anything a store offers only
after sign-in.

#### How it works

- **Store settings live in the page address.** The Filter box reads them from the address when the page loads, so a
  filter set with the store's own menu shows in Tirekick too, and the other way round. A saved search keeps the
  address (`savedSearches[].url`), so both come back when it's reopened.
- **A change applies when you press Enter or fold the box**, not on each key: Tirekick moves the tab to the same
  search with the new address (`location.assign`), like a click on the store's menu. Never on page load and never by
  itself, so a store that drops a setting can't cause a loop. That keeps to the ground rules: one page you asked for,
  nothing fetched in the background.
- **The price** goes to the store as whole dollars (a minimum rounded down, a maximum rounded up), and Tirekick's own
  shipping-included check runs on the cards as now. A saved filter whose price isn't in the address (an older one,
  or a search typed fresh) applies Tirekick-side only, as today, with a small **Apply on eBay** link.
- **Where the code goes.** Each site in `lib/sites.js` gets a `filters` table: the fields it supports and, for each,
  how to read it from a `URL` and write it to one. Two pure functions, `TKSites.readFilters(url)` and
  `TKSites.withFilters(url, filters)`, are unit tested for every field, round trip and unknown values. The panel
  builds the row from the table, so a new store (Brief 5) only adds its entries.

#### The order of PRs

1. This brief (#120).
2. **Price to the store** (merged, #122): the `filters` table with min and max, the two functions and their tests, reading the
   price from the address, Enter applies, the Apply link. An e2e check on the fake eBay and Marketplace pages that
   the address changes and the fields show it after the reload.
3. **The store row** (merged, #124): condition, Buy It Now or Auction, free shipping, delivery, listed within, US only.
4. **Hide parts and accessories**, a Tirekick-only quick filter (built as **Hide accessories**, this PR).

Small to medium. No new permission, nothing new read or sent, so `store/PRIVACY.md` doesn't change.

#### Open questions (for dabloonery)

1. Are the new store filters the right set (condition, Buy It Now or Auction, free shipping, delivery, listed
   within, US only)? (Recommended; going ahead with these.)
2. Should the panel's "cheapest first" also set the store's sort (eBay `_sop=15`, Marketplace
   `sortBy=price_ascend`), so the cheapest listings are the ones that load? (Recommended: not yet. The store's sort
   menu sits on the page and the saved search keeps it; changing the store's sort from the panel's list sort would
   reload every search you sort.)
3. Distance on Marketplace: worth a look on a real page to see whether the radius shows in the address?
   (Only dabloonery can check; tests never touch the real stores.)

#### How to know it's done

- On the fake eBay and Marketplace pages: each store setting changes the address and nothing else, the Filter box
  shows settings already in an address, and a saved search reopens with them.
- Tirekick's own filters behave as before, and filtered listings are still never sent to a model.
- `deno task test` green, and dabloonery checks on the real stores in Vivaldi that each setting narrows the results.

### Brief 14: Recall check

Added 2026-12-10. dabloonery liked the idea on 2026-12-10 ("sounds great"). Plan only; nothing built.

#### Why

Secondhand baby gear, space heaters, dressers and kids' toys are where a recall matters most, and a listing never
says it was recalled. The US Consumer Product Safety Commission (CPSC) keeps a free public recall database with a
web service anyone can call, no key or account needed. A button that checks it answers a question the price
check and scam marks can't: is this thing safe to buy at all?

#### What it does

- On a listing's own page, or a card's hover card, for things in recall-prone categories (a pure
  `TKRules.recallProne(title)`: cribs, bassinets, strollers, car seats, high chairs, baby carriers, play yards,
  dressers, space heaters, kids' toys, e-bikes, scooters and the like), a **Check recalls** button.
- One press sends the search words (the same words as "Compare prices against", trimmed to the brand and model)
  to `https://www.saferproducts.gov/RestWebServices/Recall?format=json&ProductName=<words>`. It shows up to three
  matches: title, date, hazard and remedy, each linking to the recall notice through `TKShared.safeUrl`.
  With no match it says "No CPSC recall found for these words" and never "Safe".
- Results are cached a week per set of words in `soldCache`-style storage, so the same search costs nothing.
- Also on Tirekick's own page (`hub/`), beside the look-up, and in Sell something (selling a recalled
  item is often illegal, so the seller should know too).

#### Ground rules and privacy

- This adds a third place data goes besides the chosen AI and eBay's search. Only the search words go, only when
  the person presses the button, and never in the background. Off until turned on in settings ("Check recalls on
  baby gear and other risky things").
- `https://www.saferproducts.gov/*` goes under `optional_host_permissions`, asked for when the setting is turned
  on (it's also a "New in this version" feature with **Turn on**). No new required permission.
- Update `store/PRIVACY.md`, `store/LISTING.md`, the security review and the README's Privacy section in the
  same PR.

#### Open questions (check before building)

- Matching: CPSC's `ProductName` is a wildcard match, so "graco stroller" may miss or flood. Try 30 real titles
  and pick the words that work (brand plus product type is the likely answer). Show "Possible match" wording.
- Car seats are recalled by NHTSA, not CPSC. Check whether NHTSA's public recall API covers child seats by
  brand and model; if so, add it as a second source in a later PR.
- The phone web app: check whether saferproducts.gov allows cross-origin requests. If not, the phone gets a
  link that opens CPSC's own search with the words filled in.
- Timeouts: the service can be slow. Five seconds, then "CPSC didn't answer; try again".

#### Size and files

Small to medium, two PRs. 1: `content/rules.js` (`recallProne`, `recallWords`, unit tested), a `checkRecalls`
handler in `background.js` (the fetch, cache and timeout), the setting in `options/`. 2: the button and results in
`content/panel.js`, `hub/` and the phone app, with `tests/e2e/` against a fake recall server and an `ai-off.ts`
check that nothing is sent with the setting off.

#### Done when

- `deno task test` green; the fake server shows nothing is sent until the button is pressed.
- dabloonery checks one real recalled stroller or crib listing in Vivaldi.
