# Tirekick reference

How Tirekick sounds, and where the standing reference documents are. Plans and next steps are in
[ROADMAP.md](ROADMAP.md).

## Contents

- [Voice and tone](#voice-and-tone): the guide for any new copy (from the 0.35.0 copy pass)
- [Name check, 2026-12-24](#name-check-2026-12-24): the renames dabloonery picked, in 0.59.1
- [Where the rest lives](#where-the-rest-lives): the store listing, privacy policy, security review and other references

---

## Voice and tone

### Who Tirekick sounds like

A friend who has bought a lot of used stuff and been burned a few times. They walk around the thing
with you, point at what matters, tell you the price is fine or that it smells like a scam, and then
let you decide. They don't hype, don't lecture, and don't pretend to be sure when they aren't.

The current copy is already most of the way there: plain, honest, specific. The rename is a chance to
keep that and add a little warmth and a recognizable name, not to bolt on a personality.

### Four rules

1. **Say what it found, then why.** "Skip: sold ones go for $40 less." The verdict comes first, the
   reason right after, in the same breath.
2. **Be straight about money and data.** Every cost, every thing sent anywhere, said plainly and before
   it happens. "Costs about 1¢." "Nothing leaves your browser until you press Scan."
   Be straight about the AI too: Tirekick has AI features, so never call it "no AI" or AI-free. Say the
   core features work without the AI and the AI is optional; for one action, "your AI isn't used".
3. **Confident, not certain.** Tirekick judges; it doesn't rule. Scam marks say "Likely scam" or
   "Scam?", never "Scam". Estimates say *est.*
4. **Short and kind under pressure.** Errors say what happened and the one thing to do next. No blame,
   no exclamation marks, no "Oops".

### The tire metaphor: a budget

The name carries the metaphor, so the copy mostly shouldn't. Use it in **brand moments only**:

| Use it | Don't |
|---|---|
| Tagline, store summary, welcome title, empty states, the about line | Buttons, labels, errors, settings, hover-card reasons |
| "Kick the tires before you buy." | "Tire-rific deal!", "Let's roll!", "Pump the brakes", "Hit a pothole" |
| At most one tire/garage line per screen | Car puns on listings that aren't cars |

Verbs from the metaphor that read fine in plain copy: *check*, *look over*, *kick the tires*. Use
"kick" as a verb for the action only in the tagline and welcome; buttons stay "Scan" and "Analyze".

### Words we use

| Use | Instead of | Why |
|---|---|---|
| Tirekick (one word, capital T, lowercase k) | TireKick, Tire Kick, tirekick | One name, one spelling. All lowercase only in the domain and ids. |
| listing | item, post, ad | It's what eBay and Marketplace call them. |
| score, verdict | rating, grade | "Score" is the number, "verdict" the word beside it. |
| sold prices | comps, market value | Buyers don't all know "comps". |
| typical price | sold median, median, sells for | One name for the number from recent eBay sales; "sold price" only for one sale (dabloonery, 2026-12-24). |
| profit | price gap, net, margin | What a flip leaves after fees, shipping, parts and the price paid. For your own things (nothing paid), say what comes "to you". |
| great deal | great find | Matches the verdict. A "find" is a thing on the workbench. |
| AI, the model | Claude (generic), the bot | Name the service only when it matters (a key, an error from that service). |
| your browser, this browser | locally, client-side | Plain words for where data lives. |
| Scan, Analyze | Run, Process, Evaluate | Existing button verbs; keep them. |
| likely scam, Scam? | fraud, fake (as a verdict) | We're often right but never sure. |

### Verdicts (unchanged, confirmed)

The five verdicts and their short dot labels stay as they are; they already read in this voice and
match the Tread Dot design:

| Verdict | Dot label | Long label |
|---|---|---|
| great | Great | Great deal |
| good | Good | Worth a look |
| fair | Fair | Fair price |
| pass | Skip | Skip |
| suspicious | Scam? | Likely scam *(was "Suspicious")* |

The one change: the long label for `suspicious` becomes **Likely scam**, so it matches the scam marks
("Likely scam: reposted under new codes") and the dot ("Scam?"). Today the same idea has three names.

### Stores

More stores are planned, so copy about what Tirekick *is* never depends on eBay and Marketplace:

- Describe the product with store-neutral words: "secondhand marketplaces", "secondhand listings", "the page you're on" (dabloonery, 2026-10-15). Write "secondhand", one word, the US spelling.
- Name the supported stores once, near the end, as the current list: "Works on eBay and Facebook Marketplace." Adding a store then means editing that one line.
- Store names stay where a feature really is store-specific (eBay sold prices, eBay fees, Marketplace scam patterns) and in the privacy page, which must list exactly which sites it reads and contacts, and gets updated with each new store.

### Mechanics

- **US English** everywhere: tire, color, gray, canceled, judgment, recognize, behavior.
- **Sentence case** for everything: buttons, headings, menu items. "Save a backup", not "Save A Backup".
- **Numbers:** dollars as `$40` (no `.00`), percentages `13%`, scores as bare numbers `82`. "1 listing",
  "2 listings".
- **Punctuation:** colons to join a label and its reason. No exclamation marks except in the
  ready-to-send seller message ("Hi!"). Curly quotes in UI. Ellipsis character (…) for progress.
- **Contractions** are fine and friendly: "isn't", "can't", "you've".
- **Second person** for the user in the app ("your price"); the app itself doesn't say "we" or "I", except
  "What I want", which is the user talking.
- **First person in public copy.** The store listing and the website speak as the maintainer, plainly: "I built
  Tirekick…", "email me and I'll take a look" (dabloonery, 2026-12-24: this rule wins over the older
  no-first-person rule for store and site text).

### Tone by moment

| Moment | Tone | Example |
|---|---|---|
| First run | Warm, quick | "Welcome to Tirekick. Three steps and you're kicking tires." |
| Working | Calm, specific | "Ranking 24 listings with Haiku 5.5…" |
| Good news | Plain, no cheering | "Great deal: $35 under what these sold for." |
| Bad news about a listing | Direct, not alarmed | "Likely scam: the same title is up under three codes." |
| Error | Short, one next step | "Can't reach the Claude API. Check your connection and try again." |
| Money | Exact and early | "Scan 24 listings · about 1¢" |
| Privacy | Matter-of-fact | "Stored only in this browser." |

---

## Name check, 2026-12-24

A pass over every user-facing name (panel, Home, Tirekick's page, settings, popup, menus, the phone web app,
store text) for consistency and clarity. Home's "At a glance" and "Spent on paid AI, 30 days" are left out
(they're being removed). **dabloonery said yes to all of them (2026-12-24); they ship with 0.59.1.** Three rows
went a little differently in code: row 1's "% of working median" is prompt text for the AI, never shown, so it stays; row 9 leaves "to you" for your own things (nothing was paid, so it isn't a
profit), and row 14 names the one Ollama model "Model", like OpenAI's, since it does scans and Analyze alike
(only Claude has a separate "Model for scans"). The site pages switch at the upload (ROADMAP, each upload).

| # | Old name(s) | Where | Issue | New name |
|---|---|---|---|---|
| 1 | "Typical price", "Sold median", "sold median $X", "median $X from N sales", "% of working median", "Sells for $" | Panel button and cards; CSV column (`lib/shared.js`); workbench line on saved listings; panel status; reseller chips; phone app | One number, five names. "Median" is jargon the voice guide avoids. | **Typical price** everywhere for the number; "sold price" only for one sale. CSV "Typical price"; chips "% of typical (working)"; phone "Typical price $". |
| 2 | "Typical price" (button), "What it sells for" (button), "Look up “…” with Tirekick" (menu), "Look something up" (heading) | Panel; Tirekick's page; right-click menu | Same action, three verbs. A bare noun on a button doesn't say it does something. | **Look up typical price** on both buttons (panel keeps the "free" tag). Menu and heading already say "Look up". |
| 3 | "Scan this page", "Analyze this listing" | Panel main button | Clear once learned, and the voice guide keeps both. | **Keep.** Settings already explain Scan, Analyze side by side. |
| 4 | "Check this page" | Panel, when no listings are read | Sounds like Scan; it actually copies a diagnostic report. Also next to the "This page" tab. | **Copy a page report** |
| 5 | "Add to workbench", "To workbench" | Tirekick's page and phone; saved listings in panel and Tirekick's page | Two labels for the same action. ("Bench" is code-only; users always see "workbench".) | **Add to workbench** everywhere |
| 6 | "Workbench" (heading), "Your finds" (heading), "Tirekick workbench" (title) | Tirekick's page; phone app | Same list, two headings. | **Workbench** as the heading on both; "finds" stays the word for what's on it. |
| 7 | "Great find" (tag), "Notify me about great finds on saved searches" | Home alerts; settings | "Find" also means a workbench item, and the verdict is "Great deal". | **Great deal** in both |
| 8 | "Worth another look" | Home section | Nearly the same as the Good verdict "Worth a look", but means something else (new and cheaper listings). | **Since you last looked** |
| 9 | "Price gap after fees", "biggest price gap" (sort), "~$X to you", "Profit you want" | Reseller analysis; sort menu; workbench rows; settings and Flip check | Same money, three names. | **Profit**: "Profit after fees", sort "most profit", "~$X profit". |
| 10 | "Flip check", "Check a find" | Tirekick's page; phone app | Same tool, two names. "Flip" matches the store name. | **Flip check** on both |
| 11 | "Copy questions", "Copy the questions", "Copy questions for the seller"; "Copy the checklist", "Copy the safety checklist" | Tirekick's page (two places); phone app | Five labels for two buttons. | **Copy questions for the seller** and **Copy the safety checklist** everywhere |
| 12 | "Tirekick's page", "Open Tirekick in a tab", "Open in a tab ↗" | In-app copy and What's new; toolbar right-click menu; link on the page | The page has no heading, so the name lives only in copy, and the menu calls it something else. | **Tirekick's page** in copy and the menu ("Open Tirekick's page"); the link can stay "Open in a tab ↗". |
| 13 | "Price something to sell", "Sell something", "Price it" | Getting started; Tirekick's page and phone heading; button | The Getting started step doesn't match the heading it sends you to. | Step reads **Sell something** |
| 14 | "Model", "Model for scans", "Ranking model", "Photo model" | Settings, per AI service | The scan model has two names depending on the service. | **Model for scans** for every service, beside "Photo model" |
| 15 | "Price words", "Scam marks on cards", "Other marks" | Settings, Filters and marks | "Price words" breaks the pattern, and the hint calls them marks. | **Price marks** (and "Scam marks", dropping "on cards") |
| 16 | "Spending" (jump link), "Paid AI spending" (heading), "Budget and how it's counted" (Home footer) | Settings; Home | Fine to read, but three names for one setting. | **AI spending** for the jump link and heading; the footer link stays as is. |

Not a name, but it came up: the guide said no first person for the product, while dabloonery's newer rule is
plain, first-person public copy. Settled 2026-12-24: first person wins for store and site text (see Mechanics).

---

## Where the rest lives

Each of these has one copy. Older drafts that were merged into this file (the 0.35.0 store listing and privacy
drafts, the in-app copy tables, the US English fix list and the rename plan, all done) are in git history
before 2026-10-22.

| What | Where |
|---|---|
| Store listing text, permission reasons, reviewer notes | [`store/LISTING.md`](../store/LISTING.md) |
| Privacy policy (kept in step with `site/privacy.html`) | [`store/PRIVACY.md`](../store/PRIVACY.md) |
| Security and permissions review (re-reviewed at 0.57.0, with the Vivaldi checks) | [`store/SECURITY-REVIEW.md`](../store/SECURITY-REVIEW.md) |
| What to do for each store upload | [ROADMAP.md](ROADMAP.md#chrome-web-store-each-upload) |
| How the extension behaves, state by state | [`ux-spec.md`](ux-spec.md) |
| What each number is made from and how far to trust it | [`accuracy-audit.md`](accuracy-audit.md) |
| Adding a store | [`adding-a-site.md`](adding-a-site.md) |
| Renaming the extension (a checklist from the Second Look → Tirekick rename) | [`renaming.md`](renaming.md) |
| Past design and accessibility rounds (0.20.0 to 0.28.1) | [`archive/`](archive/) |
