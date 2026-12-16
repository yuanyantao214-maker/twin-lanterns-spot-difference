# Twin Lanterns — Spot the Difference

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yuanyantao214-maker/twin-lanterns-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yuanyantao214-maker/twin-lanterns-spot-difference/reward.svg)

My entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Two near-identical pictures sit side by side under twin lanterns. Seven
details differ in each scene — find them all. Three hand-drawn canvas
illustrations, no images and no assets: **The Cat Cafe at Dusk** (a moon
that changes phase, a bow that changes colour, a clock that lies),
**Starlit Harbor** (lighthouse stripes, a sail emblem, a cat's collar bell),
and **Sakura Garden** (a missing koi, a lotus that will not open, a pagoda
finial gone teal).

## How to play

- Click a difference in either picture to ring it on both. Found details get
  a gold ring and a check badge; the counter up top tracks how many remain.
- Keyboard: arrow keys steer the magnifier, Tab switches picture, Enter
  marks, H spends a hint (a pulsing ring, −50), P pauses, R restarts,
  1–3 jump between scenes, M mutes.
- Scoring: +100 per find, −25 per miss, −50 per hint, and a time bonus for
  finishing under par. Stars rate each scene; scores carry across all three.
- Sound is synthesized with WebAudio — pentatonic chimes that climb as the
  set fills. No audio files, no fonts, no network requests.

## Run it

Open `game/index.html` in desktop Chrome (classic scripts, so `file://`
works), or serve the folder with any static server. The entry program hands
the game in with Node 22 or newer:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

That copies `game/` and `screenshots/` to the output folder and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page (one canvas, offline)
- `game/src/scenes.js` — the three illustrations and their seven differences
- `game/src/main.js` — engine: input, HUD, markers, hints, particles, sound
- `screenshots/` — real renders of the game mid-play, cover first
- `main.ts` + `vendor/makefun-game.ts` — the hand-in program and kit library

Licensed under MIT; see LICENSE.
