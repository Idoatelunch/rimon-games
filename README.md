# Rimon games (self-hosted, ad-free)
Static HTML5 builds served from GitHub Pages: `https://idoatelunch.github.io/rimon-games/<game>/`.
Each build was captured from a public mirror, Poki/ad/tracker SDKs replaced by a local no-op stub (`poki-stub.js`),
ad/tracker script tags removed, and a strict CSP meta tag added (`default-src 'self'` ... no network access to third parties).
See SOURCES.json for the origin of each build, SECURITY.md for the scan results.
Pac-Man: daleharvey/pacman (WTFPL). Bloxorz: jgordon510/quick_bloxorz (CC BY). Geometry Dash: Scratch port by Griffpatch. Other games belong to their authors; private non-commercial use.
Chrome Dino: wayou/t-rex-runner (BSD-3-Clause, The Chromium Authors). Hextris: Hextris/hextris (GPL-3.0). A Dark Room: doublespeakgames/adarkroom (MPL-2.0). These three are open-source builds taken from the official repositories (not mirrors); each folder keeps its LICENSE file and a CREDITS.md listing the Rimon changes.
