# Security review
- ClamAV scan (fresh signature DB, verified with EICAR) of all 26 game folders: 0 infected files.
- Static scan for window.open, top/parent redirects, miners (coinhive/cryptonight/...), ad/tracker hosts, eval: no miners found anywhere.
  window.open/redirect/ad-host strings found only inside stock engine code (Construct 2 / Phaser / p5 / Haxe / Ruffle / Cocos) as dormant, unused code paths; every build carries a CSP that blocks all third-party scripts, frames and connections.
- Runtime test (headless Chromium, desktop + Pixel 7 landscape, iframe from a foreign origin): no popups, no external requests, no ad-network requests, forced ad calls resolve instantly.
- eggy-car vendors the GameDistribution SDK (needed for the game's flow); it cannot load ads because of the CSP (verified: no ad request, no ad shown).

## 2026-12-15: chrome-dino, hextris, a-dark-room
- Built from the official open-source repositories. Removed: AdSense + Google Analytics + remote hextris.io/a.js loader (Hextris), Google Analytics + jQuery CDN (A Dark Room), Google Fonts links (Dino, Hextris; Exo 2 is now self-hosted, OFL).
- A Dark Room no longer calls localStorage.clear() (it would have wiped every game save on this origin); save keys are prefixed (adarkroom_*, hextris_*).
- Every page has the same CSP meta as the other games (no third-party scripts, frames or connections), the window.open guard plus a guard that blocks links out of the game.
- ClamAV 1.4.6 (signatures updated 2026-12-15): 0 infected files. Static grep for ad/tracker SDKs, miners, window.open, top/parent redirects: none left in active code.
- Runtime test (Chrome, desktop 1366x768 and Pixel 7 emulation, iframe from a foreign site, storage partitioning on): no pop-ups, no top-level navigation, no third-party requests, localStorage and IndexedDB work.

## Chess Pro and 12 MiniBattles build 20
- Both use the Hextris CSP, outbound link and popup guards, and Rimon save bridge. The game SDKs resolve locally without serving ads. Chess Pro's online services are outside the same-origin policy.
- Local Chromium tests with the Pages paths verified a chess bot reply and simultaneous two-player input in mobile emulation. These builds were not included in the earlier antivirus scan.

## Steezy Stunter
- Local scripts and fonts only. CSP blocks network connections, frames, forms and plugins. No ad requests observed in Free Ride.
- Rimon save bridge loaded. Tested simultaneous Gas and Pop in Chromium touch emulation at landscape phone sizes.
