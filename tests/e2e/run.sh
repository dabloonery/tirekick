#!/bin/sh
# Real-extension check: loads the unpacked extension in headless Chrome, serves eBay-shaped pages as
# https://www.ebay.com (host-mapped to localhost) and a mock Claude API, then drives it over DevTools.
# The browser reports a mouse (blink-settings), like desktop Chrome; headless otherwise says hover:none.
# Needs Chrome or Chromium (see ../chrome.sh), deno and openssl. Usage: tests/e2e/run.sh scores-persist.ts
cd "$(dirname "$0")" || exit 1
. ../chrome.sh
# The throwaway test certificate and extension id live outside the extension folder (Chrome warns about key files inside it).
export E2E_TMP="$(mktemp -d)"
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$E2E_TMP/key.pem" -out "$E2E_TMP/cert.pem" -days 2 -subj "/CN=www.ebay.com" -addext "subjectAltName=DNS:www.ebay.com,DNS:www.facebook.com,DNS:scontent.test.fbcdn.net,DNS:i.ebayimg.com" 2>/dev/null
deno run -A server.ts >/dev/null 2>&1 &
SRV=$!
PROFILE="$(mktemp -d)" # a fresh browser profile each run, removed at the end (they add up in /tmp)
"$CHROME" $CHROME_FLAGS --headless=new --no-sandbox --disable-gpu --user-data-dir="$PROFILE" --remote-debugging-port=9222 \
  --enable-unsafe-extension-debugging --load-extension="${EXT_DIR:-$(cd ../.. && pwd)}" --ignore-certificate-errors --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --host-resolver-rules="MAP www.ebay.com 127.0.0.1:8443, MAP www.facebook.com 127.0.0.1:8443, MAP sfbay.craigslist.org 127.0.0.1:8443, MAP www.craigslist.org 127.0.0.1:8443, MAP scontent.test.fbcdn.net 127.0.0.1:8443, MAP i.ebayimg.com 127.0.0.1:8443" about:blank >/dev/null 2>&1 &
CH=$!
sleep 3
deno run -A load.ts >/dev/null 2>&1; sleep 2
deno run -A "${1:-scores-persist.ts}"
kill $CH $SRV 2>/dev/null; wait $CH 2>/dev/null; sleep 1; rm -rf "$E2E_TMP" "$PROFILE" 2>/dev/null || { sleep 2; rm -rf "$PROFILE"; }
