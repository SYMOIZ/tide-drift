# Tide Drift

An endless 3D underwater swim through rings and jellyfish. It runs in the browser on desktop and phone.

**Play it: https://tide-drift.vercel.app**

![Gameplay](screenshots/desktop-gameplay.png)

## Features

- Endless dive that gets faster
- Ring combo multiplier up to x5
- Three lives with a short safety window after a sting
- Pause, mute and a best score saved in your browser
- Art and sound generated in code, with no asset downloads

## How to play

Steer your fish through bubble rings to build a combo. Three jellyfish stings end the dive.

| Action | Control |
| --- | --- |
| Swim | Drag anywhere, arrows or WASD |
| Pause / mute | P or Esc / M, or the buttons |

## Screenshots

| Menu | End of game |
| --- | --- |
| ![Menu](screenshots/desktop-menu.png) | ![End of game](screenshots/desktop-game-over.png) |

| Phone menu | Phone gameplay | Phone end of game |
| --- | --- | --- |
| <img src="screenshots/mobile-menu.png" width="240" alt="Menu on a phone-sized screen"> | <img src="screenshots/mobile-gameplay.png" width="240" alt="Gameplay on a phone-sized screen"> | <img src="screenshots/mobile-game-over.png" width="240" alt="End of game on a phone-sized screen"> |

Images were captured from the production build running in Google Chrome; phone images use mobile emulation.

## Technology

JavaScript, [three.js](https://threejs.org/), [Vite](https://vite.dev/), Web Audio API. Hosted on Vercel.

## Run locally

Needs Node.js 20.19 or newer.

```bash
git clone https://github.com/SYMOIZ/tide-drift.git
cd tide-drift
npm install
npm run dev
```

## Test, build and deploy

```bash
npm test          # game rule tests
npm run build     # output in dist/
npm run preview   # serve the build locally
```

Optional browser test (Python, Playwright, Google Chrome): `python3 tests/smoke.py http://localhost:4173`

Deployment: connected to Vercel with the Vite preset; every push to `main` publishes. No environment variables.

## Credits and license

Developed by Syed Moiz Musharraf with AI assistance (Claude).

Copyright (c) 2026 Syed Moiz Musharraf. All rights reserved. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
