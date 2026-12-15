# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yuew2841-spec/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yuew2841-spec/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two near-identical pictures hang side by side like a pair of lanterns.
Somewhere between them, a few details have quietly changed: a sail turned
teal, a roof cat slipped away, a snowman lost its scarf. Find them all.

Every scene is painted procedurally on a canvas — no image assets, no
network requests, no build step. Open `game/index.html` in a desktop
browser (or run `node serve.ts` and visit the printed address) and play.

## How to play

- **Click** a difference on either picture. Both copies get ringed with a
  green marker and the counter in the header ticks down:
  *Found 3/6 · 3 remaining*.
- A **wrong click** costs **+5 seconds**, flashes a red cross and shakes
  the picture. Clicking an already-found difference is free.
- **Hint** (3 per picture) makes a golden ring pulse around one unfound
  difference, but hints count against your star rating.
- Finish a picture to earn **1–3 stars**, judged on time, mistakes and
  hints used. Best stars and times are remembered per picture.
- The **Levels** screen shows a painted thumbnail of each scene with your
  stars and best time.

## The four picture pairs

1. **Harbor Dusk** — a fishing town at sunset: lighthouse, cafe awning,
   string lights and a boat that cannot decide on a sail colour. 6 differences.
2. **Lantern Night Market** — steam, silk and a hundred small lights,
   watched over by one great lantern and a roof cat. 6 differences.
3. **Snowpeak Camp** — aurora, a summit flag, a campfire and a snowman
   with questionable wardrobe choices. 6 differences.
4. **Autumn Garden** — a maple tree, a pond with ducks, pumpkins and a
   kite that will not sit still. 7 differences.

Differences mix colour changes, missing or extra objects, moved objects
and size changes. They are real but rarely obvious at first glance.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Guess a difference (either picture) |
| Arrow keys | Move the keyboard cursor (crosses between pictures) |
| Enter / Space | Guess at the cursor |
| H | Use a hint |
| R | Restart the picture |
| P / Esc | Pause / resume |
| M | Mute / unmute sound |
| 1–4 | Jump to a picture |

Sound effects are synthesised with WebAudio — chimes for a find, a low
thud for a mistake, a little arpeggio when the picture is complete.

## Layout

- `game/index.html` — page, HUD and overlays
- `game/src/main.js` — game state, input, board rendering, screenshot poses
- `game/src/scenes.js` — procedural painting of the four scenes
- `game/src/levels.js` — level catalogue and difference coordinates
- `game/src/audio.js` — WebAudio sound effects
- `serve.ts` — tiny local static server (`node serve.ts`)
- `main.ts` — packs `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — real rendered screenshots of the game

## License

MIT — see `LICENSE`.
