# Lantern Twins — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zhinian1210/makefun-lantern-twins/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zhinian1210/makefun-lantern-twins/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Lantern Twins is an original spot-the-difference game that runs in a desktop browser, fully offline. Two pictures sit side by side, almost identical — but a handful of little things have changed between them: a sail changes colour, a lighthouse lamp goes dark, a cat is suddenly black, the full moon turns into a crescent. Find them all.

## The three scenes

1. **Harbor Dusk** — 7 differences among sailboats, harbour houses, bunting and a very smug dock cat.
2. **Market Morning** — 9 differences among striped stalls, paper lanterns, fruit piles and shoppers.
3. **Moonlit Garden** — 11 differences around a cottage, a great tree with an owl and a swing, a duck pond and fireflies.

Every scene is drawn procedurally on canvas from a fixed seed — no images, no fonts, no downloads — so the pictures are pixel-for-pixel reproducible, and each difference is a variant switched on in the right-hand twin.

## How to play

- **Click a difference in either picture** to ring it in gold in both, with a check badge. The big **"Still to find"** counter, the found counter and the progress dots track your hunt.
- Each find scores **100** (chained finds raise the chime). A **wrong click** costs 25 points, adds 5 seconds, and leaves a fading red ✗.
- **3 hints per scene** (button or `H`): a pulsing blue dashed ring shows where to look, for −30 points.
- Finish a scene for a **time bonus** and a 1–3 star rating; score carries across scenes.
- Keyboard: **arrow keys** move the targeting ring across both panels, **Enter/Space** marks, `H` hint, `R` restart, `M` mute, `N` next scene.
- Sound is synthesised live with WebAudio (find chimes, wrong-click buzz, completion fanfare) and can be muted.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or just open `game/index.html` in a desktop browser — static files, no build step, no network requests.

Hand it in (outside the grader) with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Four real renders of the game, in play order: `1-start.jpg` (Harbor Dusk fresh, 7 to find), `2-harbor.jpg` (mid-hunt — 3 ringed in gold, 4 still to find), `3-market.jpg` (Market Morning with a hint ring pulsing, 5 still to find), `4-garden-complete.jpg` (Moonlit Garden solved, all 11 ringed, three stars).

## Tech

- `game/src/scenes.js` — the scene catalogue: names, pars, and every difference's place, ring size and label.
- `game/src/art.js` — the procedural painters; a difference is a variant flag in the same painting code.
- `game/src/game.js` — state, input, markers, hints, scoring, staged screenshots and the pixel self-test.
- `game/src/audio.js` — the WebAudio synth.
- `?shot=1..4` stages the four screenshots; `?selftest=1` runs an in-page pixel test proving every listed difference is really drawn and the twins are near-identical, and reports PASS/FAIL in the page.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zhvgjsee&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
