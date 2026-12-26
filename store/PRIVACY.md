# Tirekick: privacy policy

*Last updated: December 26, 2026*

Tirekick is a browser extension for people buying secondhand online. It currently works on eBay and
Facebook Marketplace, and on Craigslist if you turn that on in settings. This page says what it keeps, what it
sends, and to whom.

**The short version:** Tirekick has no server and no analytics. The developer receives nothing.
What leaves your computer goes to the store you're looking at or to a service you chose, and it's all listed below.

## What stays in your browser

All of this is kept in your browser's extension storage and never sent to the developer:

- **Your settings**, including any API key you paste in. Keys stay in this browser profile; the pages Tirekick works on never see them.
- **Listings and searches you saved, and listings you hid**, with the prices you saw, and for a saved search the great deals seen on it in the last week (title, price, address), for Home and the toolbar number.
- **Finds you put on the workbench** on Tirekick's own page: the words you looked up, the asking price, parts, your note, the typical price then, and what you paid and sold it for if you mark it bought or sold.
- **Listings you've seen** (title, price, when), so it can say "new to you" and show price drops and history. Kept for 90 days.
- **Photo fingerprints** for Marketplace listings you scroll past: a 16-character code worked out from each thumbnail (not the photo itself), so it can spot the same photo on another listing. Kept for 90 days.
- **Scores** for listings you scanned or analyzed, kept for 60 days so they come back in other searches and tabs, and **sold-price results**, kept for a day.
- **Small preferences**: each mode's sort, each search's "what I want" and filter, and where the panel sits on each site.
- **A spending estimate** for paid AI, worked out from token counts at list price.
- **Codes tacked onto listing titles** ("... SP M2465") with the title around them, so the same listing reposted under a new code is marked. Kept for 30 days.
- **How well each store's pages were read**, so Home can say when a store changed its layout.
- **Simple counters** of which features you use, shown on the Home tab.

**Not kept at all: your Marketplace chats.** With **Watch my Marketplace chats for scam lines** turned on in settings
(it's off until you turn it on), a Messenger chat open on a Marketplace page is read on your screen to look for scam
lines (a verification code, money up front, a payment trick). It's never stored, never sent anywhere, and never goes
to an AI.

You can clear what you've seen and hidden, and the spending and usage counters, in settings and on the
Home tab. You can remove saved things from the panel, and save or restore a backup file (which never
includes your API keys). Uninstalling Tirekick deletes all of it.

## What leaves your computer, and when

Tirekick does nothing on a page until you open its panel, press a button, or (for the marks on
cards) load an eBay, Marketplace, or (turned on) Craigslist page you're already looking at. With **Scan new listings
automatically** turned on (it's off until you turn it on), a search page you're looking at is scanned
as its listings load, as if you'd pressed Scan; it uses a typical price you already looked up, and asks eBay for
one only if you've also turned on **Look up typical prices on their own**. With that turned on (it's off until
you turn it on), a search you're looking at gets its typical price once, the same eBay sold-listings lookup as
the **Look up typical price** button, from your browser and signed in as you. Otherwise eBay is asked for sold prices only
when you press a button. It never browses, checks prices, or contacts anyone in the background.

| When you… | What is sent | To whom |
|---|---|---|
| Press **Scan** (or have it scan automatically), **Analyze this listing**, or **Search ideas** | Listing titles and the text on their cards (price, shipping, condition, seller rating, and the seller's name and the item's location where the card shows them); for a listing you analyze, also its description, details, and seller name; your search words, and the "what I want" and "what you're into" text you wrote | The AI service you picked in settings: Anthropic (api.anthropic.com), DeepSeek, Google Gemini, Mistral, OpenAI, OpenRouter, xAI, an address you entered, or Ollama / LM Studio on your own computer (which keeps it on your computer) |
| Press **Check photo** or right-click a photo | The photo and the listing's title | The same AI service |
| Press **From a photo** in Sell something on Tirekick's own page | The photo you pick, made smaller on your computer first. It isn't kept | The same AI service |
| Press **Check it against my photo** on eBay's or Marketplace's sell form | The first photo on the form (made smaller first if it's one you just added), the details the store filled in, and your title. It isn't kept | The same AI service |
| Compare **sold prices** (a button, as part of a scan you start, once for a search you're looking at if you turned on **Look up typical prices on their own**, or **Look up** on Tirekick's own page, including words you select on any page and choose "Look up … with Tirekick") | Your search words, in a request to ebay.com from your browser with your own eBay session, a few an hour at most | eBay |
| Scroll past Marketplace listings | A request for each thumbnail you see (the same picture the page already shows), without your Facebook cookies, so the fingerprint can be worked out on your computer. Nothing about you or the listing goes with it | Facebook's image server (fbcdn.net) |
| Press **Find photo elsewhere** | The photo's web address, opened in a new tab | Google Lens (lens.google.com) |
| Press **Test connection** in settings | Your API key, to check it works | The service you picked |

Your API key goes only to the service it belongs to: a key for an OpenAI-style service is kept with the address you entered it for, and switching services or restoring a backup never sends it to another one. It's sent the way that service's documentation says to send
it. Photos and listing text sent to an AI service fall under *that service's* privacy policy and terms,
so read the one for the service you pick. Ollama and LM Studio keep everything on your computer
(sold-price lookups still go to eBay, and you can turn those off).

## What Tirekick doesn't do

- Send anything to the developer. There's no account, server, advertising, or analytics.
- Sell or share your data, or use it for anything not described here.
- Read pages other than eBay and Facebook Marketplace, and Craigslist if you turn it on in settings (and, only when you press **Test connection** for an address you entered, that address). Its page script is present across facebook.com so it can follow you into Marketplace, but it only reads Marketplace pages. On other pages, the only thing it receives is text you select and choose to look up from the right-click menu.
- Collect payment details or messages.

## Permissions

Notifications are optional: Tirekick asks for them only when you turn on **Notify me about great deals on
saved searches**, and gives them back when you turn it off. A notification shows a listing's title and price on
your own computer; nothing is sent anywhere, and nothing is checked in the background: finds come only from
pages you open, or that **Check my saved searches** opens in front of you after you press it.

Craigslist is optional too: the browser asks for craigslist.org and its image server only when you turn on
**Also work on Craigslist** in settings, and the access goes back when you turn it off. Nothing is fetched from
Craigslist in the background.

In Firefox, sending listing text to an AI is the add-on's optional **website content** data permission. Firefox
asks when you turn on the AI in settings; say no and the AI stays off. Turn the AI off, or take the permission back
in Firefox's add-on settings (Permissions and data), and nothing goes to an AI. Tirekick sends nothing to its
developer, so Firefox lists no other data.

Each permission and what it's for is listed in `store/LISTING.md`.

## The phone workbench (tirekick.app/app)

The workbench on your phone is a web page, not the extension. Your finds and the two numbers you set (profit and
fees) are kept only in that phone's browser. Nothing is sent anywhere: it makes no requests except for its own
files from tirekick.app, and once opened it works offline. The one exception is your own AI, if you choose to add it:
with a Claude API key saved under "Your AI", pressing "Estimate with your AI" sends what you typed as the thing you're
selling, and "From a photo" sends the photo you pick (made smaller first), straight from your phone to Anthropic
under your own account and its terms. Nothing else goes, nothing goes until you press one of those buttons, and the
key is kept only in that phone's browser, never in a copy you save. "Remove the key" deletes it. Listing text you paste or share into it is checked
on the phone and not kept, except a shared link, which is saved as a note on the next find you add. A copy you save is a file on your phone; it goes where
you put it. The "See its eBay sales" link opens eBay (the app or the site) when you tap it, like any link.

## Changes and contact

If this policy changes, the new version will be posted here with a new date.
Questions: **support@tirekick.app**
